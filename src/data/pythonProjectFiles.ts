export interface PythonFileItem {
  filename: string;
  language: string;
  description: string;
  content: string;
}

export const PYTHON_PROJECT_FILES: PythonFileItem[] = [
  {
    filename: "app.py",
    language: "python",
    description: "Complete Python Streamlit application with PyPDF2, Requests/BS4, OpenAI API, manual Fisher-Yates shuffle, Pandas, and Plotly.",
    content: `"""
PS-02: Intelligent Quiz Generator from any Document / PDF / URL
Architecture:
  1. Content Extraction: PyPDF2 (PDF), Requests + BeautifulSoup (URL), Streamlit (Pasted Text)
  2. Text Preprocessing: Normalization, sanitization, whitespace/null cleaning
  3. LLM Question Generation: OpenAI API with JSON Schema enforcement
  4. Randomization: Manual Fisher-Yates Shuffle algorithm
  5. Interactive Quiz & Evaluation: Streamlit Session State & scoring engine
  6. Data Analytics: Pandas DataFrame & CSV Export
  7. Visual Analytics: Plotly Charts
"""

import os
import json
import random
import time
import requests
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from bs4 import BeautifulSoup
import PyPDF2
import streamlit as st
from dotenv import load_dotenv
from openai import OpenAI

# -----------------------------------------------------------------------------
# 1. Environment & API Configuration
# -----------------------------------------------------------------------------
load_dotenv()
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

st.set_page_config(
    page_title="Intelligent Quiz Generator | PS-02",
    page_icon="🧠",
    layout="wide",
    initial_sidebar_state="expanded"
)

# -----------------------------------------------------------------------------
# 2. Session State Initialization
# -----------------------------------------------------------------------------
if "source_text" not in st.session_state:
    st.session_state.source_text = ""
if "source_title" not in st.session_state:
    st.session_state.source_title = ""
if "quiz_questions" not in st.session_state:
    st.session_state.quiz_questions = []
if "user_answers" not in st.session_state:
    st.session_state.user_answers = {}
if "is_submitted" not in st.session_state:
    st.session_state.is_submitted = False
if "quiz_results" not in st.session_state:
    st.session_state.quiz_results = None
if "shuffle_history" not in st.session_state:
    st.session_state.shuffle_history = []

# -----------------------------------------------------------------------------
# 3. Content Extraction Utilities
# -----------------------------------------------------------------------------
def extract_text_from_pdf(uploaded_file):
    """
    Extracts text from an uploaded PDF file using PyPDF2.
    Handles corrupt, empty, or scanned image-only PDFs gracefully.
    """
    try:
        pdf_reader = PyPDF2.PdfReader(uploaded_file)
        num_pages = len(pdf_reader.pages)
        if num_pages == 0:
            return None, "The uploaded PDF has 0 pages.", 0

        extracted_text = []
        for idx, page in enumerate(pdf_reader.pages):
            text = page.extract_text()
            if text:
                extracted_text.append(text)

        full_text = "\\n".join(extracted_text).strip()
        if not full_text:
            return (
                None,
                "No readable text could be extracted. The PDF might contain scanned images without OCR.",
                num_pages
            )

        return full_text, None, num_pages
    except Exception as e:
        return None, f"Error parsing PDF file: {str(e)}", 0


def extract_text_from_url(url):
    """
    Retrieves and cleans readable text from a webpage using Requests & BeautifulSoup.
    Strips script, style, nav, header, footer, and other boilerplate elements.
    """
    try:
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/120.0.0.0 Safari/537.36"
            )
        }
        response = requests.get(url.strip(), headers=headers, timeout=12)
        response.raise_for_status()

        soup = BeautifulSoup(response.text, "html.parser")

        # Remove irrelevant HTML tags
        for tag in soup(["script", "style", "nav", "header", "footer", "aside", "noscript", "svg"]):
            tag.decompose()

        # Extract title
        title = soup.title.string.strip() if soup.title and soup.title.string else url

        # Extract body text
        lines = (line.strip() for line in soup.get_text().splitlines())
        chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
        clean_text = "\\n".join(chunk for chunk in chunks if chunk)

        if len(clean_text) < 60:
            return None, "Webpage contained little or no readable text. It may require JavaScript rendering.", ""

        return clean_text, None, title
    except requests.exceptions.Timeout:
        return None, "Connection timed out while fetching the webpage. Please verify the URL or try another source.", ""
    except requests.exceptions.RequestException as e:
        return None, f"Network or HTTP error: {str(e)}", ""
    except Exception as e:
        return None, f"Failed to parse webpage content: {str(e)}", ""


def preprocess_text(text, max_chars=25000):
    """
    Sanitizes raw text by removing null bytes, normalizing whitespace, and capping length.
    Note: In production with huge documents, document chunking and vector embeddings
    should be used instead of simple truncation.
    """
    if not text:
        return ""
    # Remove null characters and clean line breaks
    cleaned = text.replace("\\x00", "").replace("\\r\\n", "\\n").replace("\\r", "\\n")
    # Collapse consecutive spaces and blank lines
    lines = [line.strip() for line in cleaned.split("\\n") if line.strip()]
    normalized = "\\n".join(lines)
    return normalized[:max_chars]


# -----------------------------------------------------------------------------
# 4. Manual Fisher–Yates (Knuth) Shuffle Algorithm
# -----------------------------------------------------------------------------
def fisher_yates_shuffle(items):
    """
    Explicit manual implementation of the Fisher-Yates (Knuth) shuffle algorithm.
    Iterates backwards from n-1 down to 1, picking a uniform random integer index
    j in [0, i] and swapping the elements at index i and index j in O(n) time.
    
    CRITICAL: Does NOT use random.shuffle() shortcut.
    """
    arr = list(items)
    n = len(arr)
    for i in range(n - 1, 0, -1):
        # Pick random index from 0 to i (inclusive)
        j = random.randint(0, i)
        # Swap elements at indices i and j
        arr[i], arr[j] = arr[j], arr[i]
    return arr


def shuffle_quiz_options(questions_list):
    """
    Applies Fisher-Yates shuffle to randomize option positions for each question
    while preserving the exact value of the correct answer string.
    Also shuffles the question sequence.
    """
    shuffled_questions = []
    shuffle_logs = []

    for idx, q in enumerate(questions_list):
        orig_options = list(q["options"])
        # Manual Fisher-Yates on options
        new_options = fisher_yates_shuffle(orig_options)

        shuffle_logs.append({
            "question_num": idx + 1,
            "original_options": orig_options,
            "shuffled_options": new_options,
            "correct_answer": q["answer"]
        })

        shuffled_questions.append({
            "question": q["question"],
            "options": new_options,
            "answer": q["answer"],  # Value-based matching preserved
            "explanation": q.get("explanation", "Based on provided source context.")
        })

    # Shuffle question sequence as well
    final_questions = fisher_yates_shuffle(shuffled_questions)
    return final_questions, shuffle_logs


# -----------------------------------------------------------------------------
# 5. LLM API Quiz Generation (OpenAI SDK)
# -----------------------------------------------------------------------------
def generate_quiz_from_llm(content, num_questions, difficulty, quiz_type="Multiple Choice Questions"):
    """
    Calls OpenAI API to generate educational multiple choice questions strictly
    grounded in the provided source material.
    """
    if not OPENAI_API_KEY:
        return None, "OpenAI API key not found. Please set OPENAI_API_KEY in your .env file."

    client = OpenAI(api_key=OPENAI_API_KEY)

    system_prompt = f"""You are an expert educational assessment creator.
Analyze the provided source content thoroughly and generate exactly {num_questions} {difficulty} level {quiz_type}.

STRICT RULES:
1. GROUNDING: Every question, answer, and explanation must be STRICTLY DERIVED ONLY from the supplied text. Do NOT use outside trivia.
2. FORMAT: You MUST return a single valid JSON object with the key 'questions'.
3. OPTIONS: Each question must have EXACTLY 4 distinct, plausible options.
4. ANSWER: Exactly one correct answer that verbatim matches one of the 4 options.
5. EXPLANATION: Provide a concise, clear rationale citing the fact from the source text.

JSON Schema:
{{
  "questions": [
    {{
      "question": "Question text here",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Exact matching option text",
      "explanation": "Why this answer is correct according to the text"
    }}
  ]
}}
"""

    user_prompt = f"Source Content:\\n---\\n{content}\\n---\\nGenerate {num_questions} {difficulty} questions in strict JSON format."

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            response_format={"type": "json_object"},
            temperature=0.2
        )

        raw_json = response.choices[0].message.content
        data = json.loads(raw_json)

        if "questions" not in data or not isinstance(data["questions"], list):
            return None, "LLM returned invalid structure: 'questions' list missing."

        # Validate question items
        valid_questions = []
        for item in data["questions"]:
            q_text = item.get("question", "").strip()
            options = item.get("options", [])
            answer = item.get("answer", "").strip()
            explanation = item.get("explanation", "").strip()

            if not q_text or not isinstance(options, list) or len(options) != 4:
                continue

            unique_opts = list(dict.fromkeys(opt.strip() for opt in options if opt.strip()))
            if len(unique_opts) != 4:
                continue

            # Check if answer exists in options
            match = next((opt for opt in unique_opts if opt.lower() == answer.lower()), None)
            if not match:
                continue

            valid_questions.append({
                "question": q_text,
                "options": unique_opts,
                "answer": match,
                "explanation": explanation or "Verified from source text."
            })

        if not valid_questions:
            return None, "Could not extract valid 4-option questions from LLM response. Please try again."

        return valid_questions, None

    except Exception as e:
        return None, f"OpenAI API Error: {str(e)}"


# -----------------------------------------------------------------------------
# 6. Streamlit User Interface
# -----------------------------------------------------------------------------
def main():
    st.title("🧠 PS-02: Intelligent Quiz Generator")
    st.caption("AI-powered quiz generation from any PDF, Webpage URL, or Pasted Text with Fisher–Yates Shuffle, Pandas, and Plotly.")

    # Sidebar Configuration
    st.sidebar.header("⚙️ Quiz Settings")
    num_questions = st.sidebar.slider("Number of Questions", min_value=3, max_value=15, value=5, step=1)
    difficulty = st.sidebar.selectbox("Difficulty Level", ["Easy", "Medium", "Hard"], index=1)
    quiz_type = st.sidebar.selectbox("Quiz Format", ["Multiple Choice Questions"])

    st.sidebar.markdown("---")
    st.sidebar.subheader("🔬 Algorithm Pipeline")
    st.sidebar.markdown(
        """
        - **PyPDF2**: PDF text extraction
        - **Requests + BS4**: Web scraping
        - **OpenAI API**: Grounded question generation
        - **Fisher-Yates**: Manual permutation
        - **Pandas**: Analytics DataFrame
        - **Plotly**: Visual charts
        """
    )

    # Main Tabs: Input vs Results
    tab_source, tab_quiz, tab_analytics = st.tabs(["📥 1. Provide Source", "📝 2. Interactive Quiz", "📊 3. Performance Analytics"])

    # -------------------------------------------------------------------------
    # TAB 1: SOURCE SELECTION
    # -------------------------------------------------------------------------
    with tab_source:
        st.subheader("Select Content Source")
        source_mode = st.radio("Source Mode", ["PDF Document", "Webpage URL", "Pasted Text"], horizontal=True)

        extracted_text = ""
        source_title = ""

        if source_mode == "PDF Document":
            pdf_file = st.file_uploader("Upload a PDF document (.pdf)", type=["pdf"])
            if pdf_file is not None:
                with st.spinner("Extracting text from PDF pages..."):
                    text, err, pages = extract_text_from_pdf(pdf_file)
                    if err:
                        st.error(err)
                    else:
                        st.success(f"Successfully extracted text from {pdf_file.name} ({pages} pages).")
                        extracted_text = text
                        source_title = pdf_file.name

        elif source_mode == "Webpage URL":
            url_input = st.text_input("Enter Webpage URL", placeholder="https://en.wikipedia.org/wiki/Computer_hardware")
            if st.button("🌐 Fetch and Clean Webpage"):
                if not url_input:
                    st.warning("Please enter a valid URL.")
                else:
                    with st.spinner("Retrieving and parsing webpage..."):
                        text, err, title = extract_text_from_url(url_input)
                        if err:
                            st.error(err)
                        else:
                            st.success(f"Extracted clean content from: {title}")
                            st.session_state.source_text = text
                            st.session_state.source_title = title

            if st.session_state.source_text and source_mode == "Webpage URL":
                extracted_text = st.session_state.source_text
                source_title = st.session_state.source_title

        elif source_mode == "Pasted Text":
            pasted_input = st.text_area(
                "Paste notes, lecture slides, or documentation here:",
                height=220,
                placeholder="Paste any article or study material..."
            )
            if pasted_input:
                extracted_text = pasted_input
                source_title = "Pasted Study Material"

        # Preprocessing and preview
        if extracted_text:
            cleaned = preprocess_text(extracted_text)
            st.session_state.source_text = cleaned
            st.session_state.source_title = source_title

            st.markdown("### 📄 Content Overview")
            col1, col2, col3 = st.columns(3)
            col1.metric("Character Count", len(cleaned))
            col2.metric("Approx Word Count", len(cleaned.split()))
            col3.metric("Status", "Ready for Generation")

            with st.expander("🔍 View Preprocessed Content Preview"):
                st.text(cleaned[:1500] + ("..." if len(cleaned) > 1500 else ""))

            st.markdown("---")
            if st.button("🚀 Generate Quiz with AI", type="primary", use_container_width=True):
                with st.spinner("Generating grounded questions via LLM and applying Fisher–Yates shuffle..."):
                    raw_questions, err = generate_quiz_from_llm(cleaned, num_questions, difficulty, quiz_type)
                    if err:
                        st.error(err)
                    else:
                        # Apply Fisher-Yates Shuffle
                        shuffled_qs, shuffle_logs = shuffle_quiz_options(raw_questions)
                        st.session_state.quiz_questions = shuffled_qs
                        st.session_state.shuffle_history = shuffle_logs
                        st.session_state.user_answers = {}
                        st.session_state.is_submitted = False
                        st.session_state.quiz_results = None
                        st.success(f"Generated and shuffled {len(shuffled_qs)} questions successfully! Switch to Tab 2 to take the quiz.")

    # -------------------------------------------------------------------------
    # TAB 2: INTERACTIVE QUIZ
    # -------------------------------------------------------------------------
    with tab_quiz:
        if not st.session_state.quiz_questions:
            st.info("No active quiz. Please provide a source document in Tab 1 and click 'Generate Quiz'.")
        else:
            st.subheader(f"📝 Quiz: {st.session_state.source_title or 'Generated Assessment'}")
            st.caption(f"Total Questions: {len(st.session_state.quiz_questions)} | Difficulty: {difficulty}")

            # Quiz Form to prevent rerun issues
            with st.form("quiz_form"):
                for idx, q in enumerate(st.session_state.quiz_questions):
                    st.markdown(f"**Q{idx + 1}. {q['question']}**")
                    selected = st.radio(
                        f"Select answer for Question {idx + 1}:",
                        q["options"],
                        index=None,
                        key=f"q_{idx}",
                        label_visibility="collapsed"
                    )
                    if selected:
                        st.session_state.user_answers[idx] = selected
                    st.markdown("---")

                submitted = st.form_submit_button("✅ Submit Quiz", type="primary", use_container_width=True)

            if submitted:
                # Evaluation Engine
                total = len(st.session_state.quiz_questions)
                correct = 0
                results_data = []

                for idx, q in enumerate(st.session_state.quiz_questions):
                    user_ans = st.session_state.user_answers.get(idx, None)
                    is_correct = user_ans is not None and (user_ans.strip() == q["answer"].strip())
                    if is_correct:
                        correct += 1

                    status = "Correct" if is_correct else ("Unanswered" if user_ans is None else "Wrong")
                    results_data.append({
                        "Question Number": idx + 1,
                        "Question": q["question"],
                        "Selected Answer": user_ans if user_ans else "Not Answered",
                        "Correct Answer": q["answer"],
                        "Result": status,
                        "Explanation": q.get("explanation", "")
                    })

                wrong = total - correct - sum(1 for r in results_data if r["Result"] == "Unanswered")
                unanswered = sum(1 for r in results_data if r["Result"] == "Unanswered")
                percentage = round((correct / total) * 100, 1)

                # Performance Classification
                if percentage >= 80:
                    tier = "Excellent"
                elif percentage >= 60:
                    tier = "Good"
                elif percentage >= 40:
                    tier = "Average"
                else:
                    tier = "Needs Improvement"

                st.session_state.is_submitted = True
                st.session_state.quiz_results = {
                    "total": total,
                    "correct": correct,
                    "wrong": wrong,
                    "unanswered": unanswered,
                    "percentage": percentage,
                    "tier": tier,
                    "table_data": results_data
                }
                st.success(f"Quiz submitted! Score: {correct}/{total} ({percentage}% - {tier}). View Tab 3 for full analytics.")

            # Answer Review (If submitted)
            if st.session_state.is_submitted and st.session_state.quiz_results:
                st.markdown("### 📖 Answer Key & Explanations")
                for r in st.session_state.quiz_results["table_data"]:
                    color = "green" if r["Result"] == "Correct" else ("orange" if r["Result"] == "Unanswered" else "red")
                    with st.expander(f"Q{r['Question Number']}: {r['Question']} — :{color}[{r['Result']}]"):
                        st.write(f"**Your Answer:** {r['Selected Answer']}")
                        st.write(f"**Correct Answer:** {r['Correct Answer']}")
                        st.info(f"💡 **Explanation:** {r['Explanation']}")

    # -------------------------------------------------------------------------
    # TAB 3: PANDAS & PLOTLY PERFORMANCE ANALYTICS
    # -------------------------------------------------------------------------
    with tab_analytics:
        if not st.session_state.is_submitted or not st.session_state.quiz_results:
            st.info("Performance analytics will appear here after you complete and submit the quiz in Tab 2.")
        else:
            res = st.session_state.quiz_results
            st.subheader("📊 Performance Dashboard")

            # Metric Scorecards
            m1, m2, m3, m4 = st.columns(4)
            m1.metric("Final Score", f"{res['correct']} / {res['total']}")
            m2.metric("Percentage", f"{res['percentage']}%")
            m3.metric("Performance Tier", res['tier'])
            m4.metric("Unanswered", res['unanswered'])

            st.markdown("---")

            # Plotly Charts
            col_chart1, col_chart2 = st.columns(2)

            with col_chart1:
                st.markdown("#### 🎯 Answer Breakdown (Plotly Donut Chart)")
                chart_df = pd.DataFrame({
                    "Outcome": ["Correct", "Wrong", "Unanswered"],
                    "Count": [res["correct"], res["wrong"], res["unanswered"]]
                })
                fig_pie = px.pie(
                    chart_df,
                    names="Outcome",
                    values="Count",
                    color="Outcome",
                    color_discrete_map={"Correct": "#22c55e", "Wrong": "#ef4444", "Unanswered": "#f59e0b"},
                    hole=0.45
                )
                fig_pie.update_layout(margin=dict(t=20, b=20, l=20, r=20))
                st.plotly_chart(fig_pie, use_container_width=True)

            with col_chart2:
                st.markdown("#### 📈 Performance Gauge (Plotly)")
                fig_gauge = go.Figure(go.Indicator(
                    mode="gauge+number",
                    value=res["percentage"],
                    title={"text": "Score Percentage (%)"},
                    gauge={
                        "axis": {"range": [0, 100]},
                        "bar": {"color": "#3b82f6"},
                        "steps": [
                            {"range": [0, 40], "color": "#fee2e2"},
                            {"range": [40, 60], "color": "#fef3c7"},
                            {"range": [60, 80], "color": "#e0f2fe"},
                            {"range": [80, 100], "color": "#dcfce7"}
                        ],
                        "threshold": {
                            "line": {"color": "#15803d", "width": 4},
                            "thickness": 0.75,
                            "value": 80
                        }
                    }
                ))
                fig_gauge.update_layout(margin=dict(t=30, b=20, l=20, r=20))
                st.plotly_chart(fig_gauge, use_container_width=True)

            st.markdown("---")

            # Pandas DataFrame Table
            st.markdown("#### 📋 Pandas Results DataFrame")
            df = pd.DataFrame(res["table_data"])
            st.dataframe(df[["Question Number", "Question", "Selected Answer", "Correct Answer", "Result"]], use_container_width=True)

            # CSV Download using Pandas
            csv_data = df.to_csv(index=False).encode("utf-8")
            st.download_button(
                label="📥 Download quiz_results.csv",
                data=csv_data,
                file_name="quiz_results.csv",
                mime="text/csv",
                type="secondary"
            )

            # Fisher-Yates Verification Log
            with st.expander("🎲 Fisher–Yates Shuffle Execution Audit Log"):
                st.caption("Verifies that option positions were randomized while preserving correct answer text.")
                st.json(st.session_state.shuffle_history)


if __name__ == "__main__":
    main()
`,
  },
  {
    filename: "requirements.txt",
    language: "text",
    description: "Exact Python package dependencies for VS Code Windows installation.",
    content: `streamlit>=1.35.0
pandas>=2.2.0
PyPDF2>=3.0.1
plotly>=5.22.0
openai>=1.30.0
python-dotenv>=1.0.1
requests>=2.31.0
beautifulsoup4>=4.12.3
`,
  },
  {
    filename: ".env",
    language: "bash",
    description: "Environment configuration file containing OpenAI API key.",
    content: `# OpenAI API Key for intelligent quiz generation
# Get your API key at https://platform.openai.com/api-keys
OPENAI_API_KEY=your_openai_api_key_here
`,
  },
  {
    filename: ".gitignore",
    language: "text",
    description: "Git exclusion list to protect secrets and local virtual environments.",
    content: `# Environment variables and secrets
.env
*.env

# Python virtual environment
venv/
env/
ENV/
.venv/

# Python bytecode & cache
__pycache__/
*.py[cod]
*$py.class
.pytest_cache/

# Streamlit config and cache
.streamlit/

# OS metadata
Thumbs.db
.DS_Store
`,
  },
  {
    filename: "README.md",
    language: "markdown",
    description: "Complete student-friendly documentation and Windows VS Code execution guide.",
    content: `# PS-02: Intelligent Quiz Generator from Any Document / PDF / URL

A comprehensive Python and Streamlit web application that automatically generates educational multiple-choice quizzes from PDF documents, live webpage URLs, or pasted text. Built with manual Fisher–Yates shuffling, OpenAI LLM question generation, Pandas performance datasets, and interactive Plotly analytics.

---

## 🌟 Key Features

1. **Multi-Source Ingestion**:
   - **PDF Mode**: Page-by-page text extraction with PyPDF2 and error fallback.
   - **URL Mode**: Web scraping with Requests and HTML element stripping via BeautifulSoup.
   - **Pasted Text Mode**: Instant support for notes, study guides, and articles.
2. **Text Preprocessing Pipeline**:
   - Cleans null bytes, normalizes whitespace, and calculates exact character/word metrics.
3. **Grounded AI Generation**:
   - Strictly derives questions and educational explanations from the supplied text using OpenAI LLM JSON structured outputs.
4. **Manual Fisher–Yates Shuffle**:
   - Implements the true $O(n)$ backwards-swapping algorithm to randomize option positions without using \`random.shuffle()\`.
5. **Interactive Assessment**:
   - Streamlit session state management prevents unwanted reruns during answer selection.
6. **Pandas Performance Dataset**:
   - Formats evaluation into a structured DataFrame and provides one-click \`quiz_results.csv\` export.
7. **Plotly Visual Analytics**:
   - Donut charts for Correct/Wrong/Unanswered breakdowns and score gauge visualizations.

---

## 🛠️ Technology Stack

| Technology | Purpose |
| :--- | :--- |
| **Python** | Core application logic and execution engine |
| **Streamlit** | Interactive web user interface and state management |
| **PyPDF2** | PDF parsing and document text extraction |
| **Requests & BeautifulSoup** | Web fetching and HTML cleaning |
| **OpenAI Python SDK** | Grounded LLM quiz question generation |
| **Fisher–Yates Shuffle** | Manual algorithmic option and question permutation |
| **Pandas** | Result table formatting and CSV export |
| **Plotly** | Interactive score breakdown and gauge charts |

---

## 💻 Windows VS Code Step-by-Step Execution Guide

### Step 1: Open VS Code
Open Visual Studio Code on your Windows machine.

### Step 2: Create Project Folder
Create a new directory named \`PS02_Intelligent_Quiz\` and open it in VS Code:
\`\`\`powershell
mkdir PS02_Intelligent_Quiz
cd PS02_Intelligent_Quiz
\`\`\`

### Step 3: Create Files
Place \`app.py\`, \`requirements.txt\`, \`.env\`, \`.gitignore\`, and \`README.md\` inside this folder.

### Step 4: Open Terminal
Press \`Ctrl + \`\` or select **Terminal > New Terminal** in VS Code.

### Step 5: Create Virtual Environment
\`\`\`powershell
python -m venv venv
\`\`\`

### Step 6: Activate Virtual Environment
\`\`\`powershell
venv\\Scripts\\activate
\`\`\`
*(You should see \`(venv)\` appear in front of your terminal prompt)*

### Step 7: Install Dependencies
\`\`\`powershell
pip install -r requirements.txt
\`\`\`

### Step 8: Configure API Key in \`.env\`
Open \`.env\` and replace \`your_openai_api_key_here\` with your real OpenAI API key:
\`\`\`env
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxx
\`\`\`

### Step 9: Launch Application
\`\`\`powershell
streamlit run app.py
\`\`\`

### Step 10: Open in Browser
Streamlit will automatically open your default browser at:
\`\`\`text
http://localhost:8501
\`\`\`

---

## 🧪 Testing Procedure

1. Go to **Tab 1: Provide Source** and choose **Pasted Text** or **PDF Document**.
2. Set question count (e.g. 5) and difficulty (Medium) in the sidebar.
3. Click **🚀 Generate Quiz with AI**.
4. Switch to **Tab 2: Interactive Quiz** and select your answers.
5. Click **Submit Quiz**.
6. Switch to **Tab 3: Performance Analytics** to view your score, Plotly charts, and download \`quiz_results.csv\`.

---

## ⚠️ Common Troubleshooting

- **Error: \`ModuleNotFoundError: No module named 'streamlit'\`**:
  *Ensure you activated your virtual environment (\`venv\\Scripts\\activate\`) before running pip install.*
- **Error: \`OpenAI API key not found\`**:
  *Verify that your \`.env\` file is saved in the exact same root directory as \`app.py\` and contains a valid \`OPENAI_API_KEY\`.*
- **Error: \`ExecutionPolicy Error\` in Windows PowerShell**:
  *Run \`Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass\` before running \`venv\\Scripts\\activate\`.*
`,
  },
  {
    filename: "run.bat",
    language: "bat",
    description: "Windows batch script for 1-click startup.",
    content: `@echo off
echo ========================================================
echo  PS-02: Intelligent Quiz Generator - Windows Launcher
echo ========================================================
echo.

IF NOT EXIST venv (
    echo [1/3] Creating virtual environment...
    python -m venv venv
)

echo [2/3] Activating virtual environment...
call venv\\Scripts\\activate.bat

echo [3/3] Checking dependencies...
pip install -r requirements.txt --quiet

echo.
echo Starting Streamlit App at http://localhost:8501 ...
streamlit run app.py

pause
`,
  },
];

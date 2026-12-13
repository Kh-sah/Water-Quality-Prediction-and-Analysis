🌐 **Live Demo:** [Water Potability Testing – Open Website](https://water-quality-prediction-and-analysis.onrender.com/)

📂 **GitHub Repository:** [Water Quality Prediction and Analysis](https://github.com/Kh-sah/Water-Quality-Prediction-and-Analysis)

---


# 💧 Water Quality Prediction and Analysis

A Machine Learning-based web application that predicts water potability using water quality parameters. The project explores water quality data, compares multiple classification algorithms, and deploys a trained Random Forest model through a FastAPI application.

## 📌 Project Overview

Access to safe drinking water is essential for public health. This project uses machine learning techniques to analyze water quality parameters and predict whether a water sample is likely to be potable or non-potable.

Users can enter water quality measurements through a web interface and receive a prediction along with the estimated probability.

## 🎯 Objectives

- Analyze water quality data using Exploratory Data Analysis (EDA).
- Understand relationships between different water quality parameters.
- Compare multiple machine learning classification algorithms.
- Train and save a Random Forest model.
- Develop a web application for interactive predictions.

## 🛠️ Technologies Used

- Python
- Pandas and NumPy
- Matplotlib and Seaborn
- Scikit-learn
- FastAPI
- HTML, CSS and JavaScript
- Joblib
- Jupyter Notebook

## 📊 Dataset

The project uses `water_potability.csv`.

The dataset contains nine water quality features:

1. pH
2. Hardness
3. Solids
4. Chloramines
5. Sulfate
6. Conductivity
7. Organic Carbon
8. Trihalomethanes
9. Turbidity

**Target Variable:** Potability

- 0 – Non-potable water
- 1 – Potable water

## 🔍 Exploratory Data Analysis

Exploratory Data Analysis was performed to understand the dataset and identify relationships between water quality parameters.

### Correlation Heatmap

![Correlation Heatmap](static/images/heatmap.png)

## 🤖 Machine Learning Models

Three classification algorithms were implemented and compared:

- Logistic Regression
- Decision Tree Classifier
- Random Forest Classifier

### Model Performance Comparison

| Model | Accuracy | Precision | Recall | F1-Score |
|---|---:|---:|---:|---:|
| Logistic Regression | 52.44% | 41.46% | 53.13% | 46.58% |
| Decision Tree | 63.87% | 59.60% | 23.05% | 33.24% |
| Random Forest | 67.38% | 69.44% | 29.30% | 41.21% |

Random Forest achieved the highest accuracy and precision among the three evaluated models and was selected for deployment.

**Note:** The relatively low recall indicates that the deployed model misses a considerable proportion of actual potable-water samples. Predictions should not be treated as a substitute for laboratory water-quality testing.

### Model Visualizations

**Logistic Regression**

![Logistic Regression](static/images/logistic_regression.png)

**Decision Tree**

![Decision Tree](static/images/decision_tree.png)

**Random Forest**

![Random Forest](static/images/random_forest.png)

## ⚙️ Model Training

The Random Forest model was trained using:

- 80:20 train-test split
- Stratified sampling
- Median-based missing value imputation
- 300 estimators (trees)
- Balanced class weights
- Random state: 42

The trained pipeline was saved using Joblib in:

`models/random_forest.pkl`

## 🌐 Web Application

The project uses FastAPI to provide a prediction API and serve the frontend.

### Application Screenshot

![Water Quality Prediction Web App](static/images/web_app.png)

### API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/` | GET | Opens the web application |
| `/predict` | POST | Returns water potability prediction |
| `/health` | GET | Checks API health |
| `/docs` | GET | Opens interactive API documentation |

## 📁 Project Structure

```text
Water-Quality-Prediction-and-Analysis/
│
├── models/
│   └── random_forest.pkl
│
├── static/
│   ├── images/
│   │   ├── heatmap.png
│   │   ├── logistic_regression.png
│   │   ├── decision_tree.png
│   │   ├── random_forest.png
│   │   └── web_app.png
│   │
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── main.py
├── train_model.py
├── water_quality.ipynb
├── water_potability.csv
├── requirements.txt
├── .gitignore
└── README.md
```

## 🚀 Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Kh-sah/Water-Quality-Prediction-and-Analysis.git
```

### 2. Navigate to the project directory

```bash
cd Water-Quality-Prediction-and-Analysis
```

### 3. Create a virtual environment (recommended)

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the application

```bash
python -m uvicorn main:app --reload
```

### 6. Open in your browser

Application:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

## 🔮 Future Improvements

- Improve model recall and overall classification performance.
- Perform hyperparameter tuning.
- Add additional evaluation metrics and visualizations.
- Improve the frontend user experience.
- Explore additional machine learning algorithms.

## 👩‍💻 Author

**Khushi**

GitHub: [Kh-sah](https://github.com/Kh-sah)

---


/* Data Science tutorial: one page per topic, each with its own animation (ds-anim.js).
   Page: { id, title, group, anim, body (HTML), quiz: [{ q, opts, a, why }] }. */
(function () {
  const { code, note, tbl, ul, ol, keys } = window.TUT_KIT;

  const PAGES = [
    // ============================== BASICS ==============================
    {
      id: 'intro', group: 'Data Science Basics', title: 'Data Science Introduction', anim: 'pipeline',
      body: `
<p class="tut-lead"><b>Data science</b> is turning raw data into decisions and predictions. It mixes statistics, programming and domain knowledge to answer questions like <i>"which customers will cancel?"</i> or <i>"how many orders will we get next week?"</i></p>
<h2>The workflow</h2>
${tbl(['Step', 'What you do', 'Typical tools'], [
  ['1. Collect', 'Pull data from databases, files, APIs, logs', 'SQL, pandas'],
  ['2. Clean', 'Fix missing values, duplicates, wrong types', 'pandas'],
  ['3. Explore', 'Summarise and plot to find patterns', 'pandas, matplotlib, seaborn'],
  ['4. Model', 'Train a machine-learning model', 'scikit-learn, PyTorch'],
  ['5. Evaluate', 'Measure it on data it has never seen', 'scikit-learn metrics'],
  ['6. Deploy', 'Serve predictions and monitor them', 'APIs, MLOps tools'],
])}
<h2>Data science, ML and deep learning</h2>
${tbl(['Term', 'Meaning'], [['Data science', 'The whole process: questions, data, analysis, models, communication'], ['Machine learning (ML)', 'Algorithms that learn patterns from data instead of hand-written rules'], ['Deep learning', 'ML with many-layered neural networks; best for images, audio, text']])}
${note('tip', 'Most of a data scientist’s time goes into collecting and cleaning data, not modelling. Good data beats clever algorithms.')}
<h2>Your first look at data</h2>
${code(`
import pandas as pd

df = pd.read_csv("customers.csv")
print(df.shape)        # (rows, columns)
print(df.head())       # first 5 rows
print(df.describe())   # count, mean, std, min, quartiles, max
`)}
${keys(['Data science = question → data → analysis → model → decision.', 'Cleaning and exploring take most of the time.', 'Deep learning is a subset of machine learning.'])}`,
      quiz: [
        { q: 'Which step usually takes the most time?', opts: ['Choosing a model', 'Collecting and cleaning data', 'Deploying', 'Writing the report'], a: 1, why: 'Real data is messy; preparing it dominates most projects.' },
        { q: 'Deep learning is…', opts: ['Unrelated to ML', 'A subset of machine learning', 'A database', 'A type of SQL'], a: 1, why: 'It is ML using deep neural networks.' },
      ],
    },
    {
      id: 'datasets', group: 'Data Science Basics', title: 'Data Types and Datasets', anim: 'table',
      body: `
<p class="tut-lead">Most data science starts with a <b>table</b>: each row is an example (a customer, an order) and each column is a <b>feature</b>. The column you want to predict is the <b>target</b> (or label).</p>
<h2>Kinds of data</h2>
${tbl(['Type', 'Examples', 'Notes'], [['Numerical', 'age, price, temperature', 'Can be averaged'], ['Categorical', 'city, plan, colour', 'Must be encoded as numbers for most models'], ['Ordinal', 'small / medium / large', 'Categories with an order'], ['Date / time', 'signup date, timestamp', 'Extract day, month, weekday, age-of-account'], ['Text', 'reviews, tickets', 'Needs NLP: tokens or embeddings'], ['Images / audio', 'photos, recordings', 'Usually deep learning']])}
<h2>Loading and inspecting with pandas</h2>
${code(`
import pandas as pd

df = pd.read_csv("customers.csv", parse_dates=["signup"])

df.info()                         # column types and non-null counts
df["plan"].value_counts()         # how many of each category
df.select_dtypes("number").columns

X = df.drop(columns=["churned"])  # features
y = df["churned"]                 # target
`)}
${note('warn', 'Never use information that would not exist at prediction time as a feature (for example "cancellation date" to predict churn). That is called <b>data leakage</b> and makes models look great in testing but fail in real life.')}
${keys(['Rows = examples, columns = features, one column = target.', 'Know each column’s type: numeric, categorical, date, text.', 'Watch out for data leakage.'])}`,
      quiz: [
        { q: 'What is the "target"?', opts: ['Any numeric column', 'The column you want to predict', 'The first column', 'The index'], a: 1, why: 'The target (label) is what the model learns to predict.' },
        { q: 'Using "cancellation_date" to predict churn is an example of…', opts: ['Feature scaling', 'Data leakage', 'Regularisation', 'Clustering'], a: 1, why: 'It reveals the answer and won’t exist when you need a prediction.' },
      ],
    },
    {
      id: 'eda', group: 'Data Science Basics', title: 'Exploratory Data Analysis', anim: 'histogram',
      body: `
<p class="tut-lead"><b>Exploratory Data Analysis (EDA)</b> means getting to know your data before modelling: its shape, ranges, distributions, odd values and relationships.</p>
<h2>Questions to ask</h2>
${ul(['How many rows and columns? What types?', 'Which columns have missing values?', 'What does each distribution look like (histogram)?', 'Are there outliers?', 'Which features relate to the target?'])}
<h2>Distributions</h2>
<p>A <b>histogram</b> groups values into bins and counts them. Use the buttons in the animation to see normal, skewed, uniform and bimodal shapes, and watch how the <b>mean</b> and <b>median</b> differ on skewed data.</p>
${code(`
import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("orders.csv")

df["amount"].describe()                 # mean, std, quartiles
df["amount"].hist(bins=30)
plt.title("Order amount")
plt.show()

df.isna().mean().sort_values(ascending=False)       # share missing per column
df.groupby("country")["amount"].median()             # compare groups
df.select_dtypes("number").corr()["amount"]          # correlations
`)}
${tbl(['Shape', 'What it suggests'], [['Normal (bell)', 'Mean ≈ median; many methods work well'], ['Right-skewed', 'Mean > median; consider a log transform'], ['Bimodal', 'Probably two different groups mixed together'], ['Uniform', 'All values about equally likely']])}
${note('tip', 'Always plot. Very different datasets can have the same mean and standard deviation.')}
${keys(['Explore before modelling.', 'Histograms reveal shape, skew and outliers.', 'Use median for skewed data.'])}`,
      quiz: [
        { q: 'On right-skewed data, the mean is usually…', opts: ['Less than the median', 'Greater than the median', 'Equal to the median', 'Zero'], a: 1, why: 'A long right tail pulls the mean up.' },
        { q: 'A bimodal histogram often means…', opts: ['A bug in pandas', 'Two groups are mixed together', 'Perfect data', 'No outliers'], a: 1, why: 'Two peaks usually come from two populations.' },
      ],
    },
    {
      id: 'statistics', group: 'Data Science Basics', title: 'Statistics Essentials', anim: 'normal',
      body: `
<p class="tut-lead">A little statistics goes a long way: describing data, measuring spread and knowing when a difference is real.</p>
<h2>Describing data</h2>
${tbl(['Measure', 'Meaning', 'pandas'], [['Mean', 'Average', 'df.x.mean()'], ['Median', 'Middle value; robust to outliers', 'df.x.median()'], ['Std deviation (σ)', 'Typical distance from the mean', 'df.x.std()'], ['Percentiles', 'Value below which p% of data falls', 'df.x.quantile(0.95)'], ['Correlation', 'How two variables move together (−1 to 1)', 'df.corr()']])}
<h2>The normal distribution</h2>
<p>Many measurements cluster around a mean in a bell shape. For a normal distribution about <b>68%</b> of values lie within 1σ of the mean and about <b>95%</b> within 2σ. Move the sliders in the animation to see how μ and σ change the curve.</p>
<h2>Is the difference real?</h2>
<p>If version B of a page converts at 5.4% and A at 5.0%, is B better or was it luck? A <b>hypothesis test</b> answers that.</p>
${code(`
from scipy import stats

# conversions (1) and non-conversions (0) for each version
a = [1] * 500 + [0] * 9500     # 5.0%
b = [1] * 540 + [0] * 9460     # 5.4%

t, p = stats.ttest_ind(a, b)
print(f"p-value = {p:.3f}")    # below 0.05 is commonly called "significant"
`)}
${note('warn', 'Correlation is not causation. Ice-cream sales and drownings rise together because both rise in summer.')}
${keys(['Mean, median, std and percentiles describe data.', '68% within 1σ, 95% within 2σ for normal data.', 'Use tests before trusting small differences.'])}`,
      quiz: [
        { q: 'For normal data, about what share falls within 2σ of the mean?', opts: ['50%', '68%', '95%', '100%'], a: 2, why: 'The 68–95–99.7 rule.' },
        { q: 'Which is most robust to outliers?', opts: ['Mean', 'Median', 'Max', 'Sum'], a: 1, why: 'The median ignores how extreme the extremes are.' },
      ],
    },
    {
      id: 'cleaning', group: 'Data Science Basics', title: 'Data Cleaning and Feature Engineering', anim: 'cleaning',
      body: `
<p class="tut-lead">Models only learn from what you feed them. <b>Cleaning</b> fixes problems in the data; <b>feature engineering</b> creates inputs that make patterns easier to learn.</p>
<h2>Common cleaning steps</h2>
${code(`
import pandas as pd

df = df.drop_duplicates()
df["age"] = df["age"].fillna(df["age"].median())          # fill missing numbers
df["city"] = df["city"].fillna("unknown")                  # fill missing categories
df["spend"] = df["spend"].clip(upper=df["spend"].quantile(0.99))   # cap outliers
df["signup"] = pd.to_datetime(df["signup"])                # fix types
`)}
<h2>Feature engineering</h2>
${tbl(['Technique', 'Example'], [['From dates', 'account_age_days, signup_weekday'], ['Ratios', 'spend_per_order = spend / orders'], ['Aggregates', 'orders in the last 30 days'], ['One-hot encoding', 'city → city_Pune, city_Delhi, …'], ['Scaling', 'Standardise numbers to mean 0, std 1'], ['Log transform', 'log(1 + income) for skewed values']])}
<h2>Do it safely with a pipeline</h2>
${code(`
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler

numeric = ["age", "spend", "orders"]
categorical = ["city", "plan"]

prep = ColumnTransformer([
    ("num", Pipeline([("impute", SimpleImputer(strategy="median")), ("scale", StandardScaler())]), numeric),
    ("cat", Pipeline([("impute", SimpleImputer(strategy="most_frequent")), ("onehot", OneHotEncoder(handle_unknown="ignore"))]), categorical),
])
`)}
${note('warn', 'Fit imputers and scalers on the <b>training</b> data only, then apply them to test data. A Pipeline does this for you and prevents leakage.')}
${keys(['Handle duplicates, missing values, outliers and types.', 'Good features often matter more than the algorithm.', 'Use pipelines so preprocessing is learned from training data only.'])}`,
      quiz: [
        { q: 'Which is a safe way to fill a skewed numeric column?', opts: ['Mean', 'Median', 'Zero always', 'Random numbers'], a: 1, why: 'The median isn’t pulled by extreme values.' },
        { q: 'Why fit the scaler only on training data?', opts: ['It’s faster', 'To avoid leaking test information', 'Sklearn requires it', 'It uses less memory'], a: 1, why: 'Test data must stay unseen during any fitting.' },
      ],
    },

    // ============================== MACHINE LEARNING ==============================
    {
      id: 'ml', group: 'Machine Learning', title: 'What is Machine Learning?', anim: 'mltypes',
      body: `
<p class="tut-lead"><b>Machine learning</b> lets a program learn rules from examples instead of you writing them by hand.</p>
<h2>Main types</h2>
${tbl(['Type', 'Data', 'Goal', 'Examples'], [
  ['Supervised', 'Inputs with known answers (labels)', 'Predict the label for new inputs', 'Spam detection, price prediction'],
  ['Unsupervised', 'Inputs only', 'Find structure or groups', 'Customer segments, anomaly detection'],
  ['Reinforcement', 'Rewards from actions', 'Learn a strategy', 'Game playing, robotics'],
])}
<h2>Supervised: regression vs classification</h2>
${tbl(['', 'Regression', 'Classification'], [['Predicts', 'A number', 'A category'], ['Example', 'House price', 'Will this customer churn? yes/no'], ['Common models', 'Linear regression, gradient boosting', 'Logistic regression, random forest']])}
<h2>The scikit-learn pattern</h2>
${code(`
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

model = RandomForestClassifier()
model.fit(X_train, y_train)          # learn from examples
preds = model.predict(X_test)        # predict on unseen data
print(model.score(X_test, y_test))   # accuracy
`)}
${keys(['Supervised = labels; unsupervised = no labels.', 'Regression predicts numbers, classification predicts classes.', 'fit → predict → score is the core loop.'])}`,
      quiz: [
        { q: 'Grouping customers without labels is…', opts: ['Supervised', 'Unsupervised', 'Reinforcement', 'Regression'], a: 1, why: 'There are no answers to learn from, only structure to find.' },
        { q: 'Predicting tomorrow’s temperature is…', opts: ['Classification', 'Regression', 'Clustering', 'Encoding'], a: 1, why: 'The output is a number.' },
      ],
    },
    {
      id: 'linear-regression', group: 'Machine Learning', title: 'Linear Regression', anim: 'regression',
      body: `
<p class="tut-lead"><b>Linear regression</b> fits a straight line <code>y = w·x + b</code> through data to predict a number. It is the "hello world" of machine learning.</p>
<h2>How it learns</h2>
<p>The model measures how wrong it is with the <b>mean squared error (MSE)</b>: the average of the squared red gaps in the animation. <b>Gradient descent</b> nudges <code>w</code> and <code>b</code> step by step in the direction that lowers the error. Try a very high learning rate to see it overshoot.</p>
${code(`
MSE = (1/n) · Σ (prediction − actual)²
w ← w − learning_rate · ∂MSE/∂w
b ← b − learning_rate · ∂MSE/∂b
`, 'Formula')}
<h2>With scikit-learn</h2>
${code(`
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

model = LinearRegression()
model.fit(X_train, y_train)

print("slope(s):", model.coef_, "intercept:", model.intercept_)
pred = model.predict(X_test)
print("MAE:", mean_absolute_error(y_test, pred))
`)}
<h2>From scratch with NumPy</h2>
${code(`
import numpy as np

w, b, lr = 0.0, 0.0, 0.1
for step in range(1000):
    pred = w * x + b
    err = pred - y
    w -= lr * 2 * (err * x).mean()
    b -= lr * 2 * err.mean()
`)}
${note('tip', 'Linear models are fast, explainable and a great baseline. Always try one before reaching for something complex.')}
${keys(['Fits y = w·x + b by minimising squared error.', 'Gradient descent updates weights step by step.', 'Use it as a baseline.'])}`,
      quiz: [
        { q: 'What does linear regression minimise?', opts: ['Accuracy', 'Mean squared error', 'Number of features', 'Training time'], a: 1, why: 'It finds the line with the smallest squared errors.' },
        { q: 'A learning rate that is too large causes…', opts: ['Slow but steady learning', 'Overshooting or diverging', 'Perfect fits', 'Fewer features'], a: 1, why: 'Steps jump past the minimum.' },
      ],
    },
    {
      id: 'logistic-regression', group: 'Machine Learning', title: 'Logistic Regression and Classification', anim: 'logistic',
      body: `
<p class="tut-lead"><b>Logistic regression</b> predicts the probability that something belongs to a class (spam or not, churn or not). Despite the name, it is a classification model.</p>
<h2>How it works</h2>
${ol(['Compute a score <code>z = w·x + b</code>, like linear regression.', 'Squash it into 0–1 with the <b>sigmoid</b> function.', 'Predict class 1 if the probability is above a threshold (usually 0.5).'])}
<p>The animation shows the <b>decision boundary</b> (purple line) moving as the model trains; red rings mark misclassified points.</p>
${code(`
from sklearn.linear_model import LogisticRegression

clf = LogisticRegression(max_iter=1000)
clf.fit(X_train, y_train)

proba = clf.predict_proba(X_test)[:, 1]   # probability of class 1
pred = (proba >= 0.5).astype(int)
print("accuracy:", (pred == y_test).mean())
`)}
<h2>Multi-class</h2>
<p>For more than two classes (e.g. cat / dog / bird), the same idea uses <b>softmax</b> to produce one probability per class that sums to 1.</p>
${keys(['Outputs a probability via the sigmoid.', 'A threshold turns probabilities into classes.', 'Softmax generalises it to many classes.'])}`,
      quiz: [
        { q: 'The sigmoid function outputs values between…', opts: ['−1 and 1', '0 and 1', '0 and 100', 'Any number'], a: 1, why: 'It maps any score to a probability.' },
        { q: 'Logistic regression is used for…', opts: ['Regression only', 'Classification', 'Clustering', 'Dimensionality reduction'], a: 1, why: 'It predicts class probabilities.' },
      ],
    },
    {
      id: 'trees', group: 'Machine Learning', title: 'Decision Trees and Random Forests', anim: 'tree',
      body: `
<p class="tut-lead">A <b>decision tree</b> asks a series of yes/no questions about the features (<i>"is x &lt; 0.45?"</i>) and each answer leads to a prediction. The animation shows each split cutting the space into regions.</p>
<h2>Pros and cons</h2>
${tbl(['Pros', 'Cons'], [['Easy to explain', 'A single deep tree overfits easily'], ['No feature scaling needed', 'Small data changes can change the tree'], ['Handles mixed feature types', 'Axis-aligned splits only']])}
<h2>Ensembles fix the weaknesses</h2>
${tbl(['Model', 'Idea', 'When'], [['Random forest', 'Many trees on random samples and features; average their votes', 'Strong default for tabular data'], ['Gradient boosting (XGBoost, LightGBM)', 'Trees added one by one, each fixing the previous errors', 'Often the best accuracy on tables']])}
${code(`
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier

tree = DecisionTreeClassifier(max_depth=3).fit(X_train, y_train)
forest = RandomForestClassifier(n_estimators=300, random_state=42).fit(X_train, y_train)
boost = HistGradientBoostingClassifier().fit(X_train, y_train)

for name, m in [("tree", tree), ("forest", forest), ("boosting", boost)]:
    print(name, m.score(X_test, y_test))

# which features mattered most?
import pandas as pd
pd.Series(forest.feature_importances_, index=X_train.columns).sort_values().tail(10)
`)}
${note('tip', 'For tabular business data (rows and columns), gradient-boosted trees often beat deep learning. Try them first.')}
${keys(['Trees split data with yes/no questions.', 'Forests average many trees; boosting chains them.', 'Boosted trees are top performers on tables.'])}`,
      quiz: [
        { q: 'A random forest combines…', opts: ['Many decision trees', 'Many linear models', 'Neural networks', 'Clusters'], a: 0, why: 'It averages the votes of many randomised trees.' },
        { q: 'Best first choice for a typical spreadsheet-style dataset?', opts: ['A huge transformer', 'Gradient-boosted trees', 'A CNN', 'K-means'], a: 1, why: 'Boosted trees excel on tabular data.' },
      ],
    },
    {
      id: 'kmeans', group: 'Machine Learning', title: 'K-Means Clustering', anim: 'kmeans',
      body: `
<p class="tut-lead"><b>K-means</b> groups unlabelled data into <code>k</code> clusters. It is used for customer segments, grouping documents and compressing colours.</p>
<h2>The algorithm</h2>
${ol(['Place <code>k</code> centroids randomly (the diamonds).', '<b>Assign</b> every point to its nearest centroid.', '<b>Move</b> each centroid to the average of its points.', 'Repeat until nothing changes.'])}
<p>Change <b>k</b> in the animation: too few clusters merge real groups, too many split them.</p>
${code(`
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

X_scaled = StandardScaler().fit_transform(df[["spend", "orders", "visits"]])

km = KMeans(n_clusters=4, n_init=10, random_state=42)
df["segment"] = km.fit_predict(X_scaled)

df.groupby("segment")[["spend", "orders", "visits"]].mean()   # describe each segment
`)}
<h2>Choosing k: the elbow method</h2>
${code(`
inertias = [KMeans(n_clusters=k, n_init=10).fit(X_scaled).inertia_ for k in range(1, 10)]
# plot k vs inertia and pick the "elbow" where improvement slows down
`)}
${note('warn', 'K-means uses distances, so always scale features first. Otherwise a column measured in thousands dominates one measured in units.')}
${keys(['Assign to nearest centroid, move centroid, repeat.', 'Scale features first.', 'Pick k with the elbow method and domain sense.'])}`,
      quiz: [
        { q: 'K-means is…', opts: ['Supervised', 'Unsupervised', 'Reinforcement', 'A neural network'], a: 1, why: 'It needs no labels.' },
        { q: 'Why scale features before k-means?', opts: ['To speed up plotting', 'Distances would be dominated by large-unit columns', 'Sklearn requires it', 'To add labels'], a: 1, why: 'K-means is distance-based.' },
      ],
    },
    {
      id: 'overfitting', group: 'Machine Learning', title: 'Train/Test Split and Overfitting', anim: 'overfit',
      body: `
<p class="tut-lead">A model that memorises its training data but fails on new data is <b>overfitting</b>. One that is too simple to capture the pattern is <b>underfitting</b>. Drag the polynomial degree in the animation and watch the test error.</p>
<h2>Splitting the data</h2>
${tbl(['Set', 'Used for', 'Typical size'], [['Training', 'Fitting the model', '60–80%'], ['Validation', 'Choosing settings (hyperparameters)', '10–20%'], ['Test', 'Final, honest score: touched once', '10–20%']])}
${code(`
from sklearn.model_selection import train_test_split, cross_val_score

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

# 5-fold cross-validation on the training set
scores = cross_val_score(model, X_train, y_train, cv=5)
print(scores.mean(), scores.std())
`)}
<h2>Diagnosing</h2>
${tbl(['Symptom', 'Diagnosis', 'Fix'], [['High train error, high test error', 'Underfitting', 'More features, more complex model'], ['Low train error, high test error', 'Overfitting', 'More data, simpler model, regularisation'], ['Low train error, low test error', 'Good fit', 'Ship it (and monitor)']])}
${note('warn', 'For time-based data (sales, prices), split by time: train on the past, test on the future. A random split leaks the future.')}
${keys(['Judge models on data they haven’t seen.', 'Overfitting = great on train, poor on test.', 'Cross-validation gives a more reliable estimate.'])}`,
      quiz: [
        { q: 'Train error 1%, test error 30%. This is…', opts: ['Underfitting', 'Overfitting', 'A good fit', 'Data cleaning'], a: 1, why: 'It memorised the training data.' },
        { q: 'How often should you use the test set?', opts: ['Every experiment', 'Once, at the end', 'Never', 'Only for training'], a: 1, why: 'Reusing it turns it into training data in disguise.' },
      ],
    },
    {
      id: 'metrics', group: 'Machine Learning', title: 'Evaluation Metrics', anim: 'metrics',
      body: `
<p class="tut-lead">Accuracy alone can lie. If 99% of transactions are legitimate, a model that always says "legit" is 99% accurate and useless. Pick metrics that match the cost of mistakes.</p>
<h2>The confusion matrix</h2>
${tbl(['', 'Predicted positive', 'Predicted negative'], [['Actually positive', 'True positive (TP)', 'False negative (FN)'], ['Actually negative', 'False positive (FP)', 'True negative (TN)']])}
${tbl(['Metric', 'Formula', 'Answers'], [['Precision', 'TP / (TP + FP)', 'When I say positive, how often am I right?'], ['Recall', 'TP / (TP + FN)', 'Of all real positives, how many did I catch?'], ['F1', '2·P·R / (P + R)', 'Balance of precision and recall'], ['ROC AUC', 'Area under ROC curve', 'Ranking quality across all thresholds']])}
<p>Move the <b>threshold</b> in the animation: a lower threshold catches more fraud (higher recall) but raises false alarms (lower precision).</p>
${code(`
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score

proba = clf.predict_proba(X_test)[:, 1]
pred = (proba >= 0.3).astype(int)          # threshold chosen for high recall

print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred))
print("ROC AUC:", roc_auc_score(y_test, proba))
`)}
<h2>Regression metrics</h2>
${tbl(['Metric', 'Meaning'], [['MAE', 'Average absolute error, in the target’s units'], ['RMSE', 'Like MAE but punishes big errors more'], ['R²', 'Share of variance explained (1 = perfect)']])}
${keys(['Accuracy misleads on imbalanced data.', 'Precision vs recall is a threshold trade-off.', 'Choose metrics by the cost of each mistake.'])}`,
      quiz: [
        { q: 'Missing a cancer case is very costly. Prioritise…', opts: ['Precision', 'Recall', 'Accuracy', 'Training speed'], a: 1, why: 'Recall measures how many real positives you catch.' },
        { q: 'Lowering the threshold usually…', opts: ['Raises precision', 'Raises recall', 'Changes nothing', 'Removes false positives'], a: 1, why: 'More items are flagged positive, catching more true positives.' },
      ],
    },
    {
      id: 'gradient-descent', group: 'Machine Learning', title: 'Gradient Descent', anim: 'gradient',
      body: `
<p class="tut-lead"><b>Gradient descent</b> is how almost every ML model, including deep networks, learns. It repeatedly steps "downhill" on the loss function until it reaches a low point.</p>
<h2>The update rule</h2>
${code('parameter ← parameter − learning_rate × gradient', 'Formula')}
<p>The <b>gradient</b> is the slope: it tells you which way is uphill, so you step the other way. In the animation, the orange ball is the model’s parameter; try different learning rates.</p>
${tbl(['Learning rate', 'Behaviour'], [['Too small', 'Tiny steps; takes forever'], ['Good', 'Steady progress to a minimum'], ['Too large', 'Overshoots, bounces, or diverges']])}
<h2>Variants</h2>
${tbl(['Variant', 'Uses per step', 'Notes'], [['Batch GD', 'All data', 'Accurate but slow on big data'], ['Stochastic GD (SGD)', 'One example', 'Noisy but fast'], ['Mini-batch GD', '32–1024 examples', 'The standard in deep learning'], ['Adam', 'Mini-batches + adaptive steps', 'Popular default optimiser']])}
${note('note', 'The loss surface can have several valleys (local minima). Noise from mini-batches and good initialisation help the model find a good one.')}
${keys(['Step opposite the gradient to reduce loss.', 'The learning rate controls step size.', 'Mini-batch SGD and Adam power deep learning.'])}`,
      quiz: [
        { q: 'Gradient descent moves parameters…', opts: ['Up the gradient', 'Opposite the gradient', 'Randomly', 'Only once'], a: 1, why: 'Opposite the slope means downhill on the loss.' },
        { q: 'The usual choice for training deep networks?', opts: ['Full-batch GD', 'Mini-batch with Adam or SGD', 'No optimiser', 'K-means'], a: 1, why: 'Mini-batches balance speed and stability.' },
      ],
    },

    // ============================== DEEP LEARNING ==============================
    {
      id: 'neural-networks', group: 'Deep Learning', title: 'Neural Networks', anim: 'neuralnet',
      body: `
<p class="tut-lead">A <b>neural network</b> is layers of simple units ("neurons"). Each neuron takes a weighted sum of its inputs, adds a bias and applies an activation function. Stacking many layers lets the network learn very complex patterns.</p>
<h2>One neuron</h2>
${code('output = activation( w1·x1 + w2·x2 + … + b )', 'Formula')}
<h2>Layers</h2>
${tbl(['Layer', 'Role'], [['Input', 'Receives the features (pixels, numbers, token IDs)'], ['Hidden', 'Learn intermediate patterns; "deep" = many hidden layers'], ['Output', 'Produces the prediction (a number, or class probabilities)']])}
<p>The animation shows a <b>forward pass</b>: signals flow from inputs through hidden layers to the outputs. Blue connections have positive weights, red negative; thickness shows strength.</p>
<h2>A network in PyTorch</h2>
${code(`
import torch
from torch import nn

model = nn.Sequential(
    nn.Linear(3, 5), nn.ReLU(),    # input (3) -> hidden 1 (5)
    nn.Linear(5, 5), nn.ReLU(),    # hidden 1 -> hidden 2
    nn.Linear(5, 2),               # hidden 2 -> output (2 classes)
)

x = torch.randn(8, 3)              # a batch of 8 examples, 3 features each
logits = model(x)                  # forward pass, shape (8, 2)
print(logits.softmax(dim=1))       # class probabilities
`)}
${note('tip', 'Deep learning shines on unstructured data (images, audio, text). For small tabular datasets, tree models are often better and simpler.')}
${keys(['Neuron = weighted sum + bias + activation.', 'Layers stack to learn complex functions.', 'Forward pass turns inputs into predictions.'])}`,
      quiz: [
        { q: 'What makes a network "deep"?', opts: ['Many hidden layers', 'A big dataset', 'A GPU', 'Using Python'], a: 0, why: 'Depth refers to the number of layers.' },
        { q: 'A neuron computes…', opts: ['A database query', 'A weighted sum + bias, then an activation', 'Only a max', 'A random number'], a: 1, why: 'That is the basic building block.' },
      ],
    },
    {
      id: 'activations', group: 'Deep Learning', title: 'Activation Functions', anim: 'activations',
      body: `
<p class="tut-lead">Without an <b>activation function</b>, stacked layers collapse into one big linear function. Activations add the non-linearity that lets networks learn curves, edges and meaning.</p>
${tbl(['Function', 'Formula', 'Range', 'Used for'], [
  ['ReLU', 'max(0, x)', '0 → ∞', 'Default for hidden layers; fast and simple'],
  ['Sigmoid', '1 / (1 + e^−x)', '0 → 1', 'Binary output probabilities'],
  ['Tanh', '(e^x − e^−x)/(e^x + e^−x)', '−1 → 1', 'Older RNNs; zero-centred'],
  ['GELU', 'x · Φ(x)', '≈ −0.17 → ∞', 'Transformers (BERT, GPT-style models)'],
  ['Softmax', 'e^xi / Σ e^xj', '0 → 1, sums to 1', 'Multi-class output layer'],
])}
<p>Switch between functions in the animation and watch the orange point trace each curve.</p>
${code(`
import torch
x = torch.linspace(-3, 3, 7)
print(torch.relu(x))
print(torch.sigmoid(x))
print(torch.tanh(x))
print(torch.nn.functional.gelu(x))
`)}
${note('note', 'Sigmoid and tanh flatten out for large inputs, so their gradients become tiny ("vanishing gradients"). That is one reason ReLU-family functions dominate hidden layers.')}
${keys(['Activations add non-linearity.', 'ReLU for hidden layers; sigmoid/softmax for outputs.', 'GELU is common in transformers.'])}`,
      quiz: [
        { q: 'Which activation is the common default for hidden layers?', opts: ['Sigmoid', 'ReLU', 'Softmax', 'None'], a: 1, why: 'ReLU is simple, fast and trains well.' },
        { q: 'Softmax outputs…', opts: ['Any real numbers', 'Probabilities that sum to 1', 'Only 0 or 1', 'Negative numbers'], a: 1, why: 'It turns scores into a probability distribution.' },
      ],
    },
    {
      id: 'backprop', group: 'Deep Learning', title: 'Backpropagation and Training', anim: 'backprop',
      body: `
<p class="tut-lead"><b>Backpropagation</b> works out how much each weight contributed to the error, using the chain rule from calculus. Gradient descent then updates every weight. Repeat for many batches and the loss falls.</p>
<h2>One training step</h2>
${ol(['<b>Forward pass</b>: compute predictions (blue wave in the animation).', '<b>Loss</b>: compare predictions with the true labels.', '<b>Backward pass</b>: compute gradients layer by layer, output to input (orange wave).', '<b>Update</b>: optimiser adjusts every weight a little.'])}
<h2>The PyTorch training loop</h2>
${code(`
import torch
from torch import nn

model = nn.Sequential(nn.Linear(20, 64), nn.ReLU(), nn.Linear(64, 2))
loss_fn = nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.parameters(), lr=1e-3)

for epoch in range(10):
    model.train()
    for xb, yb in train_loader:            # mini-batches
        logits = model(xb)                 # 1. forward
        loss = loss_fn(logits, yb)         # 2. loss
        optimizer.zero_grad()
        loss.backward()                    # 3. backward (backprop)
        optimizer.step()                   # 4. update
    print(epoch, loss.item())
`)}
${tbl(['Term', 'Meaning'], [['Epoch', 'One full pass over the training data'], ['Batch size', 'Examples per update step'], ['Loss function', 'Cross-entropy for classification, MSE for regression'], ['Optimizer', 'Adam, SGD with momentum, AdamW']])}
${keys(['Forward → loss → backward → update.', 'Backprop = chain rule for gradients.', 'zero_grad, backward, step is the PyTorch rhythm.'])}`,
      quiz: [
        { q: 'What does loss.backward() do?', opts: ['Loads data', 'Computes gradients', 'Updates the learning rate', 'Saves the model'], a: 1, why: 'It runs backpropagation.' },
        { q: 'An epoch is…', opts: ['One batch', 'One pass over all training data', 'One neuron', 'One layer'], a: 1, why: 'Every example is seen once per epoch.' },
      ],
    },
    {
      id: 'cnn', group: 'Deep Learning', title: 'Convolutional Neural Networks (CNNs)', anim: 'cnn',
      body: `
<p class="tut-lead"><b>CNNs</b> are built for images. Instead of connecting every pixel to every neuron, they slide small <b>filters</b> (kernels) across the image to detect local patterns like edges, then combine them into shapes and objects.</p>
<h2>Convolution</h2>
<p>A 3×3 kernel multiplies the pixels under it, sums the result and writes one number to the <b>feature map</b>. Then it slides one step and repeats. The animation uses a horizontal-edge kernel on the letter "A".</p>
<h2>Typical CNN layers</h2>
${tbl(['Layer', 'Does'], [['Conv2d', 'Learns many filters; outputs feature maps'], ['ReLU', 'Non-linearity'], ['Pooling', 'Downsamples (e.g. max of each 2×2 block)'], ['Flatten + Linear', 'Turns features into class scores']])}
${code(`
import torch
from torch import nn

cnn = nn.Sequential(
    nn.Conv2d(1, 16, kernel_size=3, padding=1), nn.ReLU(), nn.MaxPool2d(2),   # 28x28 -> 14x14
    nn.Conv2d(16, 32, kernel_size=3, padding=1), nn.ReLU(), nn.MaxPool2d(2),  # 14x14 -> 7x7
    nn.Flatten(),
    nn.Linear(32 * 7 * 7, 10),                                                # 10 digit classes
)

images = torch.randn(64, 1, 28, 28)    # batch of 64 grayscale 28x28 images
print(cnn(images).shape)                # torch.Size([64, 10])
`)}
${note('tip', 'In practice, start from a <b>pretrained</b> model (transfer learning) and fine-tune it on your images. It needs far less data and time.')}
${keys(['Kernels slide over images to detect local patterns.', 'Early layers find edges; later layers find objects.', 'Use pretrained CNNs for transfer learning.'])}`,
      quiz: [
        { q: 'What does a convolution kernel do?', opts: ['Sorts pixels', 'Slides over the image computing weighted sums', 'Deletes noise', 'Adds labels'], a: 1, why: 'Each position produces one feature-map value.' },
        { q: 'Max pooling…', opts: ['Increases image size', 'Downsamples feature maps', 'Is a loss function', 'Normalises labels'], a: 1, why: 'It keeps the strongest response in each block.' },
      ],
    },
    {
      id: 'rnn', group: 'Deep Learning', title: 'RNNs and Sequence Models', anim: 'rnn',
      body: `
<p class="tut-lead">Text, speech and time series are <b>sequences</b>: order matters. A <b>recurrent neural network (RNN)</b> reads one item at a time and carries a <b>hidden state</b> (memory) forward to the next step.</p>
<h2>How it works</h2>
<p>At each step: <code>h_t = f(h_{t−1}, x_t)</code>. The orange dot in the animation is the memory passing from word to word.</p>
${tbl(['Model', 'Idea', 'Notes'], [['Simple RNN', 'One hidden state', 'Forgets long-range information'], ['LSTM', 'Gates decide what to keep or forget', 'Handles longer sequences'], ['GRU', 'A simpler LSTM', 'Similar quality, fewer parameters'], ['Transformer', 'Attention over all positions at once', 'Replaced RNNs for most text tasks']])}
${code(`
import torch
from torch import nn

lstm = nn.LSTM(input_size=32, hidden_size=64, batch_first=True)
x = torch.randn(8, 20, 32)         # 8 sequences, 20 steps, 32 features per step
out, (h, c) = lstm(x)
print(out.shape)                    # (8, 20, 64): output at every step
print(h.shape)                      # (1, 8, 64): final hidden state
`)}
${note('note', 'RNNs process steps one after another, which is slow to train on long sequences. Transformers process all positions in parallel.')}
${keys(['RNNs carry a hidden state through a sequence.', 'LSTM/GRU remember longer than simple RNNs.', 'Transformers now dominate text.'])}`,
      quiz: [
        { q: 'What does an RNN pass from step to step?', opts: ['The loss', 'A hidden state (memory)', 'The learning rate', 'Labels'], a: 1, why: 'The hidden state summarises what it has read so far.' },
        { q: 'Why did LSTMs improve on simple RNNs?', opts: ['Gates help keep long-range information', 'They are smaller', 'They need no data', 'They use pixels'], a: 0, why: 'Gates control what to remember and forget.' },
      ],
    },
    {
      id: 'transformers', group: 'Deep Learning', title: 'Transformers and Attention', anim: 'attention',
      body: `
<p class="tut-lead"><b>Transformers</b> power modern language models. Their key idea is <b>self-attention</b>: every token looks at every other token and decides how much each one matters for understanding it.</p>
<h2>Attention in one picture</h2>
<p>In "The cat sat on the mat because <b>it</b> was warm", the word "it" should attend strongly to "cat" or "mat". The animation draws thicker lines for higher attention weights.</p>
<h2>How attention is computed</h2>
${ol(['Each token becomes three vectors: <b>query</b> (what I’m looking for), <b>key</b> (what I contain) and <b>value</b> (what I pass on).', 'Score = query · key for every pair of tokens.', 'Softmax turns scores into weights that sum to 1.', 'Each token’s new representation is the weighted sum of values.'])}
${code('Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V', 'Formula')}
${code(`
import torch
from torch import nn

attn = nn.MultiheadAttention(embed_dim=64, num_heads=8, batch_first=True)
x = torch.randn(2, 10, 64)              # 2 sentences, 10 tokens, 64-dim embeddings
out, weights = attn(x, x, x)            # self-attention: Q = K = V = x
print(out.shape, weights.shape)          # (2, 10, 64), (2, 10, 10)
`)}
${tbl(['Model family', 'Built from', 'Good at'], [['Encoder (BERT-style)', 'Encoder blocks', 'Classification, search, embeddings'], ['Decoder (GPT-style)', 'Decoder blocks', 'Text generation, chat'], ['Encoder-decoder (T5-style)', 'Both', 'Translation, summarisation']])}
${note('tip', 'See the <a href="#/ai">AI Learning</a> section for how large language models built on transformers are used in real systems.')}
${keys(['Self-attention lets every token weigh every other token.', 'Q, K, V vectors; softmax(QKᵀ/√d)V.', 'Transformers process tokens in parallel.'])}`,
      quiz: [
        { q: 'The core mechanism of a transformer is…', opts: ['Convolution', 'Self-attention', 'Pooling', 'K-means'], a: 1, why: 'Attention relates every token to every other token.' },
        { q: 'GPT-style models are built from…', opts: ['Encoder blocks only', 'Decoder blocks', 'CNN layers', 'Decision trees'], a: 1, why: 'Decoder-only transformers generate text token by token.' },
      ],
    },
    {
      id: 'regularization', group: 'Deep Learning', title: 'Regularization and Dropout', anim: 'dropout',
      body: `
<p class="tut-lead">Deep networks have millions of parameters and overfit easily. <b>Regularisation</b> techniques make them generalise better to new data.</p>
<h2>Dropout</h2>
<p>During training, <b>dropout</b> switches off a random share of neurons in each batch (try the slider). The network can’t rely on any single neuron, so it learns more robust features. At prediction time all neurons are used.</p>
${code(`
from torch import nn

model = nn.Sequential(
    nn.Linear(100, 256), nn.ReLU(), nn.Dropout(p=0.5),
    nn.Linear(256, 256), nn.ReLU(), nn.Dropout(p=0.5),
    nn.Linear(256, 10),
)

model.train()   # dropout ON while training
model.eval()    # dropout OFF for validation and predictions
`)}
<h2>Other techniques</h2>
${tbl(['Technique', 'How it helps'], [['Weight decay (L2)', 'Penalises large weights; AdamW(weight_decay=0.01)'], ['Data augmentation', 'Flip, crop, rotate images; create more varied training data'], ['Early stopping', 'Stop when validation loss stops improving'], ['Batch normalisation', 'Stabilises training; mild regularising effect'], ['More data', 'The most reliable fix of all']])}
${note('warn', 'Forgetting <code>model.eval()</code> before evaluating leaves dropout on and gives noisy, worse results.')}
${keys(['Dropout randomly disables neurons during training.', 'Weight decay, augmentation and early stopping also help.', 'Switch to eval() mode for predictions.'])}`,
      quiz: [
        { q: 'Dropout is active during…', opts: ['Training only', 'Prediction only', 'Both', 'Neither'], a: 0, why: 'At inference all neurons are used.' },
        { q: 'Which is NOT a regularisation technique?', opts: ['Dropout', 'Weight decay', 'Data augmentation', 'Increasing the learning rate to 10'], a: 3, why: 'A huge learning rate just breaks training.' },
      ],
    },
    {
      id: 'training-practice', group: 'Deep Learning', title: 'Training Deep Models in Practice', anim: 'training',
      body: `
<p class="tut-lead">Training a deep model well is mostly careful engineering: good data loading, watching the right curves, and saving the best checkpoint.</p>
<h2>Watch both curves</h2>
<p>Training loss should fall. <b>Validation loss</b> falls too, then starts rising when the model begins to overfit. The animation marks where <b>early stopping</b> would keep the best model.</p>
${code(`
import torch

best, patience, bad = float("inf"), 5, 0
for epoch in range(100):
    train_one_epoch(model, train_loader, optimizer)

    model.eval()
    with torch.no_grad():
        val_loss = sum(loss_fn(model(xb), yb).item() for xb, yb in val_loader) / len(val_loader)

    if val_loss < best:
        best, bad = val_loss, 0
        torch.save(model.state_dict(), "best.pt")     # keep the best checkpoint
    else:
        bad += 1
        if bad >= patience:
            print("early stopping at epoch", epoch)
            break
`)}
<h2>Practical checklist</h2>
${ul(['Start with a pretrained model when one exists (transfer learning).', 'Overfit a tiny batch first: if you can’t, there is a bug.', 'Use a GPU: <code>model.to("cuda")</code> and move each batch too.', 'Try a learning-rate schedule (warm-up, cosine decay).', 'Fix random seeds and log every run’s settings and metrics.', 'Use mixed precision to train faster with less memory.'])}
${keys(['Track training and validation loss.', 'Save the best checkpoint; stop early.', 'Pretrained models + GPU + logging save weeks.'])}`,
      quiz: [
        { q: 'Validation loss starts rising while training loss keeps falling. This means…', opts: ['Underfitting', 'Overfitting has begun', 'A perfect model', 'The GPU is broken'], a: 1, why: 'The model is fitting noise in the training data.' },
        { q: 'A good first sanity check?', opts: ['Train for a week', 'Overfit a tiny batch', 'Delete the validation set', 'Use a random model'], a: 1, why: 'If it can’t memorise 10 examples, something is wrong.' },
      ],
    },

    // ============================== PRODUCTION ==============================
    {
      id: 'mlops', group: 'Production', title: 'ML in Production (MLOps)', anim: 'mlops',
      body: `
<p class="tut-lead">A model in a notebook helps nobody. <b>MLOps</b> is the practice of training, deploying and monitoring models reliably, as a repeating loop.</p>
<h2>The loop</h2>
${tbl(['Stage', 'What happens', 'Tools'], [['Data', 'Versioned, validated datasets', 'Data warehouse, DVC'], ['Train', 'Reproducible training jobs', 'Python scripts, schedulers'], ['Evaluate', 'Must beat the current model on a fixed test set', 'scikit-learn, custom checks'], ['Registry', 'Store model + metrics + version', 'MLflow'], ['Serve', 'API or batch predictions; canary releases', 'FastAPI, cloud ML services'], ['Monitor', 'Accuracy, latency, data drift', 'Dashboards, alerts']])}
<h2>Serving a model with FastAPI</h2>
${code(`
import joblib
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()
model = joblib.load("churn_model.joblib")     # a fitted sklearn Pipeline

class Customer(BaseModel):
    age: int
    plan: str
    spend: float
    orders: int

@app.post("/predict")
def predict(c: Customer):
    import pandas as pd
    proba = model.predict_proba(pd.DataFrame([c.model_dump()]))[0, 1]
    return {"churn_probability": round(float(proba), 3)}
`)}
<h2>Data drift</h2>
<p>The world changes: new products, new users, new seasons. When live data stops looking like training data, accuracy drops silently. Compare live feature distributions with training ones and retrain when they drift.</p>
${note('tip', 'Batch predictions (scored nightly into a table) are simpler and cheaper than a real-time API. Use real-time only when you need an answer within the request.')}
${keys(['Version data, code and models.', 'Only promote models that beat the current one.', 'Monitor accuracy, latency and drift; retrain on a schedule.'])}`,
      quiz: [
        { q: 'Live data slowly stops looking like training data. This is…', opts: ['Overfitting', 'Data drift', 'Dropout', 'Batching'], a: 1, why: 'Drift silently degrades model accuracy.' },
        { q: 'When is a real-time prediction API needed?', opts: ['Always', 'When the answer is needed within the request', 'Never', 'Only for images'], a: 1, why: 'Otherwise batch scoring is simpler and cheaper.' },
      ],
    },

    // ============================== REFERENCE ==============================
    {
      id: 'glossary', group: 'Reference', title: 'Glossary', anim: 'neuralnet',
      body: `
<p class="tut-lead">Quick definitions of the terms used across this tutorial.</p>
${tbl(['Term', 'Meaning'], [
  ['Activation function', 'Non-linear function applied by a neuron (ReLU, sigmoid, …)'],
  ['Attention', 'Mechanism that lets each token weigh every other token'],
  ['Backpropagation', 'Computing gradients of the loss for every weight'],
  ['Batch / epoch', 'Examples per update / one pass over all training data'],
  ['Classification', 'Predicting a category'],
  ['Clustering', 'Grouping unlabelled data (e.g. k-means)'],
  ['CNN', 'Convolutional neural network, for images'],
  ['Cross-validation', 'Rotating train/validation splits for a reliable score'],
  ['Data leakage', 'Training on information unavailable at prediction time'],
  ['Dropout', 'Randomly disabling neurons during training'],
  ['Feature', 'An input column'],
  ['Gradient descent', 'Stepping parameters downhill on the loss'],
  ['Hyperparameter', 'A setting you choose (learning rate, depth), not learned'],
  ['Loss function', 'Number measuring how wrong predictions are'],
  ['Overfitting', 'Great on training data, poor on new data'],
  ['Precision / recall', 'Correctness of positive predictions / share of positives found'],
  ['Regression', 'Predicting a number'],
  ['Regularisation', 'Techniques that reduce overfitting'],
  ['RNN / LSTM', 'Sequence models with a hidden state'],
  ['Target / label', 'The value to predict'],
  ['Transfer learning', 'Starting from a pretrained model'],
  ['Transformer', 'Attention-based architecture behind modern language models'],
])}`,
      quiz: [],
    },
    { id: 'exam', group: 'Reference', title: 'Final Exam', anim: 'backprop', widget: 'exam',
      body: '<p class="tut-lead">20 random questions from across the Data Science tutorial. Score 80% or more to pass. Your best score is saved in this browser.</p>', quiz: [] },
  ];

  window.DS_TUTORIAL = PAGES;
})();

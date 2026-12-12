-- ============================================================
-- ACNS Live Exam Portal — SEED: Statistics for Data Science — Assessment 1
-- Run AFTER schema.sql. Safe to re-run (deletes and re-creates this exam).
-- ============================================================
delete from public.exams where title = 'Statistics for Data Science — Assessment 1';
insert into public.exams (id, title, instructions, status, shuffle, show_result, is_current) values
  ('11111111-1111-1111-1111-111111111111', 'Statistics for Data Science — Assessment 1', '• 30 MCQ (1 mark each) + 8 written questions (5 marks each) = 70 marks. No negative marking.
• No time limit — but the examiner is watching you live on camera; keep your camera on and stay in frame for the whole exam.
• The exam runs in fullscreen. Leaving fullscreen, switching tabs/windows, copy, paste, right-click and screenshots are logged and shown to the examiner.
• For each MCQ, choose ONE option and write a 1–3 line justification of why that option is correct — the examiner reads it.
• For numerical questions show the formula, the substitution and the final number. Round to 2–3 decimals. z-critical values: 1.645 (90%), 1.96 (95%), 2.33 (98%), 2.576 (99%). Chi-square critical (α=0.05): df1=3.84, df2=5.99, df3=7.81.
• Answers autosave. Click Submit only when done — you cannot edit afterwards.', 'draft', false, false, true);

insert into public.questions (id, exam_id, ord, type, text, options, marks, topic) values
  ('00000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 1, 'mcq', 'A fintech company''s monthly transaction-amount data is heavily right-skewed because of a few very large corporate transfers. Which measure of central tendency should be reported as the ''typical'' transaction to the business head?', '["Mean, because it uses every data point", "Median, because it is robust to extreme values", "Mode, because it is the most frequent value", "Geometric mean, because the data are amounts"]'::jsonb, 1, 'Descriptive statistics'),
  ('00000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 2, 'mcq', 'Why is the sample variance computed with n−1 in the denominator instead of n?', '["Because samples are always smaller than populations", "Because deviations are measured from the sample mean x̄ rather than the true mean μ, which makes Σ(x−x̄)² systematically too small; n−1 makes the estimator unbiased", "Because one observation is always an outlier and is removed", "Because the sample standard deviation must always be larger than the population standard deviation"]'::jsonb, 1, 'Sample variance / n−1'),
  ('00000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 3, 'mcq', 'Customer tenure has mean 50 months and standard deviation 10 months. A customer with 72 months tenure has a z-score of:', '["0.44", "1.2", "2.2", "22"]'::jsonb, 1, 'Z-score'),
  ('00000000-0000-0000-0000-000000000004', '11111111-1111-1111-1111-111111111111', 4, 'mcq', 'For a normally distributed variable, approximately what percentage of observations lie within ±2 standard deviations of the mean?', '["68%", "90%", "95%", "99.7%"]'::jsonb, 1, 'Normal distribution'),
  ('00000000-0000-0000-0000-000000000005', '11111111-1111-1111-1111-111111111111', 5, 'mcq', 'Daily order values have population standard deviation σ = 20. If you repeatedly draw samples of size n = 100 and compute the sample mean, the standard deviation of those sample means (standard error) is:', '["20", "2", "0.2", "200"]'::jsonb, 1, 'Central Limit Theorem'),
  ('00000000-0000-0000-0000-000000000006', '11111111-1111-1111-1111-111111111111', 6, 'mcq', 'Which of the following is NOT a core assumption of one-way ANOVA?', '["Normality of the sampling distribution of the means", "Homogeneity of variance across groups", "Independent, random samples", "Equal sample sizes in every group"]'::jsonb, 1, 'ANOVA assumptions'),
  ('00000000-0000-0000-0000-000000000007', '11111111-1111-1111-1111-111111111111', 7, 'mcq', 'Which statement correctly defines the p-value?', '["The probability that the null hypothesis is true", "The probability that the alternative hypothesis is true", "The probability of observing a test statistic at least as extreme as the one observed, assuming the null hypothesis is true", "The probability of making a Type II error"]'::jsonb, 1, 'p-value'),
  ('00000000-0000-0000-0000-000000000008', '11111111-1111-1111-1111-111111111111', 8, 'mcq', 'A fraud model tests H0: ''the transaction is legitimate''. It blocks a transaction that was actually legitimate. This is:', '["A Type I error (false positive)", "A Type II error (false negative)", "A correct rejection", "Not an error — H0 was accepted"]'::jsonb, 1, 'Type I / Type II error'),
  ('00000000-0000-0000-0000-000000000009', '11111111-1111-1111-1111-111111111111', 9, 'mcq', 'You want to test whether the mean handling time of 15 sampled support tickets differs from the SLA of 8 minutes. The population standard deviation is unknown. The appropriate test is:', '["One-sample z-test", "One-sample t-test", "Chi-square goodness-of-fit test", "Paired t-test"]'::jsonb, 1, 'Z-test vs t-test'),
  ('00000000-0000-0000-0000-000000000010', '11111111-1111-1111-1111-111111111111', 10, 'mcq', 'A bank''s call centre receives on average 4 calls per minute (Poisson). The probability of receiving zero calls in a given minute is closest to:', '["0.25", "0.135", "0.018", "0.004"]'::jsonb, 1, 'Poisson distribution'),
  ('00000000-0000-0000-0000-000000000011', '11111111-1111-1111-1111-111111111111', 11, 'mcq', 'An email campaign has a 10% open rate. For 50 recipients (independent), the mean and variance of the number of opens are:', '["Mean 5, variance 5", "Mean 5, variance 4.5", "Mean 10, variance 9", "Mean 5, variance 0.5"]'::jsonb, 1, 'Binomial distribution'),
  ('00000000-0000-0000-0000-000000000012', '11111111-1111-1111-1111-111111111111', 12, 'mcq', 'Covariance between ad spend (₹) and revenue (₹) is 4.2 × 10⁸. Which statement is correct?', '["The relationship is very strong because the covariance is large", "Covariance alone cannot tell us the strength, because it depends on the units; correlation (scale-free, in [−1, 1]) is needed", "A covariance above 1 is impossible, so the data must be wrong", "Covariance and correlation are always numerically equal for financial data"]'::jsonb, 1, 'Covariance vs correlation'),
  ('00000000-0000-0000-0000-000000000013', '11111111-1111-1111-1111-111111111111', 13, 'mcq', 'Two variables have a strong, monotonic but clearly non-linear relationship, and the data contain a few extreme outliers. The more appropriate correlation measure is:', '["Pearson correlation", "Spearman rank correlation", "Covariance", "Coefficient of variation"]'::jsonb, 1, 'Pearson vs Spearman'),
  ('00000000-0000-0000-0000-000000000014', '11111111-1111-1111-1111-111111111111', 14, 'mcq', 'For a dataset, Q1 = 20 and Q3 = 40. Using the 1.5 × IQR rule, any value above which threshold is flagged as an outlier?', '["60", "70", "80", "100"]'::jsonb, 1, 'IQR / outliers'),
  ('00000000-0000-0000-0000-000000000015', '11111111-1111-1111-1111-111111111111', 15, 'mcq', 'Which of the following is NOT part of the five-number summary used in a box plot?', '["Minimum", "Median", "Mean", "Third quartile (Q3)"]'::jsonb, 1, 'Five-number summary'),
  ('00000000-0000-0000-0000-000000000016', '11111111-1111-1111-1111-111111111111', 16, 'mcq', 'A disease affects 1% of the population. A test has 99% sensitivity (true positive rate) and a 5% false positive rate. A randomly chosen person tests positive. The probability they actually have the disease is closest to:', '["99%", "95%", "50%", "17%"]'::jsonb, 1, 'Bayes theorem'),
  ('00000000-0000-0000-0000-000000000017', '11111111-1111-1111-1111-111111111111', 17, 'mcq', 'If a random variable X follows a log-normal distribution, then:', '["log(X) follows a normal distribution", "X is symmetric about its mean", "X can take negative values", "eˣ follows a normal distribution"]'::jsonb, 1, 'Log-normal distribution'),
  ('00000000-0000-0000-0000-000000000018', '11111111-1111-1111-1111-111111111111', 18, 'mcq', 'A product''s sales follow a Pareto / power-law pattern (20% of SKUs give 80% of revenue). Before fitting a linear model, a data scientist wants to make the distribution closer to normal and then verify it. The right combination is:', '["Min-max scaling, verified with a bar chart", "Box-Cox (or log) transformation, verified with a Q-Q plot", "One-hot encoding, verified with a histogram", "Z-score standardisation, verified with a pie chart"]'::jsonb, 1, 'Power law / Box-Cox'),
  ('00000000-0000-0000-0000-000000000019', '11111111-1111-1111-1111-111111111111', 19, 'mcq', 'A chi-square goodness-of-fit test compares observed vs expected counts across 3 payment-mode categories (UPI, Card, Cash). The degrees of freedom are:', '["1", "2", "3", "n − 1 where n is the sample size"]'::jsonb, 1, 'Chi-square goodness of fit'),
  ('00000000-0000-0000-0000-000000000020', '11111111-1111-1111-1111-111111111111', 20, 'mcq', 'A 95% confidence interval for average session duration is (48 s, 52 s). The correct interpretation is:', '["There is a 95% probability that the population mean lies between 48 and 52", "95% of all users have session durations between 48 and 52 seconds", "If we repeated the sampling procedure many times, about 95% of the intervals constructed this way would contain the true population mean", "The sample mean has a 95% chance of being between 48 and 52"]'::jsonb, 1, 'Confidence interval'),
  ('00000000-0000-0000-0000-000000000021', '11111111-1111-1111-1111-111111111111', 21, 'mcq', 'To halve the margin of error of a confidence interval (same confidence level, same σ), the sample size must be:', '["Doubled", "Halved", "Quadrupled", "Increased by 50%"]'::jsonb, 1, 'Margin of error'),
  ('00000000-0000-0000-0000-000000000022', '11111111-1111-1111-1111-111111111111', 22, 'mcq', 'P(customer uses app) = 0.4, P(customer uses website) = 0.5, and P(uses both) = 0.2. The probability a customer uses the app OR the website is:', '["0.9", "0.7", "0.5", "0.2"]'::jsonb, 1, 'Addition rule'),
  ('00000000-0000-0000-0000-000000000023', '11111111-1111-1111-1111-111111111111', 23, 'mcq', 'Two cards are drawn without replacement from a standard 52-card deck. The probability that both are aces is:', '["1/169", "1/221", "1/26", "4/52 × 4/52"]'::jsonb, 1, 'Multiplication rule (dependent events)'),
  ('00000000-0000-0000-0000-000000000024', '11111111-1111-1111-1111-111111111111', 24, 'mcq', 'Which statement is TRUE?', '["A PDF value can never exceed 1", "A CDF is defined only for discrete random variables", "A PMF gives P(X = x) for a discrete variable, while for a continuous variable P(X = x) = 0 and probabilities come from areas under the PDF", "The CDF of a continuous variable can decrease as x increases"]'::jsonb, 1, 'PDF / PMF / CDF'),
  ('00000000-0000-0000-0000-000000000025', '11111111-1111-1111-1111-111111111111', 25, 'mcq', 'Daily candy sales are uniformly distributed between 2 and 8 units (continuous uniform). The variance is:', '["3", "5", "6", "12"]'::jsonb, 1, 'Uniform distribution'),
  ('00000000-0000-0000-0000-000000000026', '11111111-1111-1111-1111-111111111111', 26, 'mcq', 'When plotting a histogram of customer ages, using far too many bins typically results in:', '["A smoother estimate of the distribution", "A noisy, jagged shape that over-fits sampling noise; a kernel density estimate (KDE) is one way to smooth it", "Loss of all information about the distribution''s shape", "A histogram identical to a box plot"]'::jsonb, 1, 'Histogram / KDE'),
  ('00000000-0000-0000-0000-000000000027', '11111111-1111-1111-1111-111111111111', 27, 'mcq', 'In one-way ANOVA, the F-statistic is:', '["Within-group variance ÷ between-group variance", "Between-group variance (mean square between) ÷ within-group variance (mean square within); a large F suggests at least one group mean differs", "Total variance ÷ number of groups", "The difference between the largest and smallest group means"]'::jsonb, 1, 'ANOVA F-statistic'),
  ('00000000-0000-0000-0000-000000000028', '11111111-1111-1111-1111-111111111111', 28, 'mcq', 'The same 40 employees are tested for productivity before training, 1 month after and 3 months after. The appropriate ANOVA design is:', '["One-way ANOVA with independent groups", "Repeated-measures ANOVA", "Factorial ANOVA with two between-subject factors", "Chi-square test of independence"]'::jsonb, 1, 'Types of ANOVA'),
  ('00000000-0000-0000-0000-000000000029', '11111111-1111-1111-1111-111111111111', 29, 'mcq', 'A test gives p = 0.03. Which conclusion is correct?', '["Reject H0 at α = 0.05 and also at α = 0.01", "Reject H0 at α = 0.05 but fail to reject at α = 0.01", "Fail to reject H0 at both α = 0.05 and α = 0.01", "Accept H1 with 97% probability of being true"]'::jsonb, 1, 'Hypothesis testing decision'),
  ('00000000-0000-0000-0000-000000000030', '11111111-1111-1111-1111-111111111111', 30, 'mcq', 'A loan applicant''s credit score is at the 90th percentile of all applicants. This means:', '["Their score is 90% of the maximum possible score", "About 90% of applicants have a score less than or equal to theirs", "They have a 90% probability of repayment", "Exactly 90 applicants have a lower score"]'::jsonb, 1, 'Percentiles'),
  ('00000000-0000-0000-0000-000000000031', '11111111-1111-1111-1111-111111111111', 31, 'written', 'A fintech dataset of transaction amounts is heavily right-skewed (median ₹1,200, mean ₹4,800, a few transactions above ₹10 lakh).
(a) Which measures of central tendency and dispersion would you report to a business head, and why?
(b) You now want to use ''amount'' as a feature in a linear regression. Which transformation would you apply, and how would you verify that it worked (name the plot and describe what you look for)?', null, 5, 'Descriptive statistics & transformations'),
  ('00000000-0000-0000-0000-000000000032', '11111111-1111-1111-1111-111111111111', 32, 'written', 'Explain, with intuition and a small numeric illustration, why dividing by n−1 (instead of n) gives an unbiased estimate of population variance. Connect your explanation to the concept of degrees of freedom: why is one degree of freedom ''lost'' when we use the sample mean?', null, 5, 'Degrees of freedom'),
  ('00000000-0000-0000-0000-000000000033', '11111111-1111-1111-1111-111111111111', 33, 'written', 'The current checkout page converts at 4%. A redesigned page is shown to 2,000 users and 92 of them convert.
(a) State H0 and H1.
(b) Which test would you use and why?
(c) Compute the test statistic and conclude at α = 0.05 (use SE = √(p₀(1−p₀)/n) with p₀ = 0.04).
(d) Explain to the product manager what a Type I and a Type II error would mean in this business context, and which one is costlier here.', null, 5, 'Hypothesis testing (A/B test)'),
  ('00000000-0000-0000-0000-000000000034', '11111111-1111-1111-1111-111111111111', 34, 'written', 'State the Central Limit Theorem precisely (what converges, to what, with what mean and standard deviation). Explain why it lets us use z-tests on sample means even when individual observations (e.g., transaction amounts) are far from normal. What changes if the sample size is only n = 10 from a heavily skewed population, and what would you do instead?', null, 5, 'Central Limit Theorem'),
  ('00000000-0000-0000-0000-000000000035', '11111111-1111-1111-1111-111111111111', 35, 'written', 'In 2020 the payment-mode mix at a retail chain was UPI 50%, Card 30%, Cash 20%. A 2025 sample of 400 transactions shows UPI 240, Card 100, Cash 60. At α = 0.05, has the mix changed? Show: expected counts, the chi-square statistic, degrees of freedom, critical value, decision, and a one-line business interpretation.', null, 5, 'Chi-square goodness of fit'),
  ('00000000-0000-0000-0000-000000000036', '11111111-1111-1111-1111-111111111111', 36, 'written', 'Marketing wants to know whether cost-per-acquisition (CPA) differs across three channels: Google Ads, Meta Ads and LinkedIn Ads (30 campaigns each).
(a) Set up the one-way ANOVA (H0/H1, factor, levels).
(b) Explain how the total variance is partitioned (SST = SSB + SSW) and how the F-statistic is built from it.
(c) List the assumptions you must check and how you would check each.
(d) What would you do if the F-test is significant? What if the assumptions are badly violated?', null, 5, 'ANOVA design'),
  ('00000000-0000-0000-0000-000000000037', '11111111-1111-1111-1111-111111111111', 37, 'written', 'A fraud detection model is ''99% accurate'' (99% sensitivity and 99% specificity). Only 0.1% of transactions are actually fraudulent.
(a) Using Bayes'' theorem, compute the probability that a transaction flagged as fraud is actually fraudulent. Show every step.
(b) Explain the result to a non-technical risk head, and explain what ''base rate fallacy'' means here.
(c) How does this relate to Naive Bayes classifiers — what does the ''naive'' assumption say?', null, 5, 'Bayes theorem / base rates'),
  ('00000000-0000-0000-0000-000000000038', '11111111-1111-1111-1111-111111111111', 38, 'written', 'A customer-satisfaction survey of n = 400 users gives a mean score of 7.8 with sample standard deviation s = 1.6.
(a) Construct a 95% confidence interval for the true mean score (show the formula, standard error and the bounds).
(b) Interpret the interval correctly in one sentence (avoid the common misinterpretation).
(c) The CEO wants a margin of error of ±0.1 at 95% confidence. What sample size is needed?
(d) When would you use the t-distribution instead of z here?', null, 5, 'Confidence interval & margin of error');

insert into public.answer_keys (question_id, correct_option, rubric) values
  ('00000000-0000-0000-0000-000000000001', 1, null),
  ('00000000-0000-0000-0000-000000000002', 1, null),
  ('00000000-0000-0000-0000-000000000003', 2, null),
  ('00000000-0000-0000-0000-000000000004', 2, null),
  ('00000000-0000-0000-0000-000000000005', 1, null),
  ('00000000-0000-0000-0000-000000000006', 3, null),
  ('00000000-0000-0000-0000-000000000007', 2, null),
  ('00000000-0000-0000-0000-000000000008', 0, null),
  ('00000000-0000-0000-0000-000000000009', 1, null),
  ('00000000-0000-0000-0000-000000000010', 2, null),
  ('00000000-0000-0000-0000-000000000011', 1, null),
  ('00000000-0000-0000-0000-000000000012', 1, null),
  ('00000000-0000-0000-0000-000000000013', 1, null),
  ('00000000-0000-0000-0000-000000000014', 1, null),
  ('00000000-0000-0000-0000-000000000015', 2, null),
  ('00000000-0000-0000-0000-000000000016', 3, null),
  ('00000000-0000-0000-0000-000000000017', 0, null),
  ('00000000-0000-0000-0000-000000000018', 1, null),
  ('00000000-0000-0000-0000-000000000019', 1, null),
  ('00000000-0000-0000-0000-000000000020', 2, null),
  ('00000000-0000-0000-0000-000000000021', 2, null),
  ('00000000-0000-0000-0000-000000000022', 1, null),
  ('00000000-0000-0000-0000-000000000023', 1, null),
  ('00000000-0000-0000-0000-000000000024', 2, null),
  ('00000000-0000-0000-0000-000000000025', 0, null),
  ('00000000-0000-0000-0000-000000000026', 1, null),
  ('00000000-0000-0000-0000-000000000027', 1, null),
  ('00000000-0000-0000-0000-000000000028', 1, null),
  ('00000000-0000-0000-0000-000000000029', 1, null),
  ('00000000-0000-0000-0000-000000000030', 1, null),
  ('00000000-0000-0000-0000-000000000031', null, '(a) [2.5] Report MEDIAN (robust to the few huge transfers; mean is pulled up ~4x) and IQR / percentiles (P25–P75, maybe P95) rather than SD; may also show mean separately with a note. Mentions skew explicitly. Trimmed mean acceptable as an addition.
(b) [2.5] Log transformation (or Box-Cox with fitted lambda; log1p if zeros). Verify with a Q-Q plot of the transformed variable against normal quantiles: points should fall close to the 45° line; before transform they curve upward at the right tail. A histogram/KDE looking bell-shaped is partial credit. Bonus: note that right-skew suggests log-normal, so log makes it ~normal.'),
  ('00000000-0000-0000-0000-000000000032', null, '[5] Key points: (1) Sample mean x̄ is the value that MINIMISES Σ(x−x̄)², so deviations from x̄ are on average smaller than deviations from the true μ → dividing by n underestimates σ² (biased low). (2) Dividing by n−1 inflates the estimate just enough that E[s²] = σ² (unbiased). (3) Degrees of freedom: once x̄ is fixed, only n−1 deviations are free — the last is determined because Σ(x−x̄)=0. (4) Numeric illustration: e.g. population {1,2,3} σ²=2/3; averaging the n-denominator variance over all samples of size 2 (with replacement) gives 1/3, while n−1 gives 2/3. Any correct small example earns credit. (5) Effect vanishes for large n.
Award 1 mark each for: bias direction with reason, unbiasedness statement, df argument, numeric illustration, clarity.'),
  ('00000000-0000-0000-0000-000000000033', null, '(a) [1] H0: p = 0.04; H1: p > 0.04 (one-sided acceptable; two-sided p ≠ 0.04 also acceptable if conclusion is consistent).
(b) [1] One-sample z-test for a proportion: large n, np₀=80 and n(1−p₀)=1920 both >10, so normal approximation holds; σ known under H0.
(c) [2] p̂ = 92/2000 = 0.046. SE = √(0.04×0.96/2000) = √(0.0000192) = 0.00438. z = (0.046−0.04)/0.00438 ≈ 1.37. One-sided p ≈ 0.085 (two-sided ≈ 0.17). z < 1.645 (or 1.96) → FAIL TO REJECT H0: not enough evidence that the redesign improved conversion, even though the sample shows 4.6%.
(d) [1] Type I: conclude the new page is better when it isn''t → ship a redesign that doesn''t help (wasted dev/rollout cost, possible hidden regression). Type II: new page really is better but we don''t detect it → lose the uplift. Candidate should argue which is costlier (either defensible if reasoned: usually missing a real 0.6pp uplift at scale is costly → argue for more data / higher power rather than shipping on weak evidence).'),
  ('00000000-0000-0000-0000-000000000034', null, '[5] CLT: for i.i.d. samples of size n from ANY distribution with finite mean μ and variance σ², the sampling distribution of the sample mean x̄ approaches Normal(μ, σ/√n) as n grows (standard error = σ/√n). [2 marks for precise statement incl. mean and SE]
Why z-tests work: the test statistic (x̄−μ₀)/(σ/√n) is approximately standard normal regardless of the raw data''s shape, so p-values from the z-table are valid for large n (rule of thumb n ≥ 30, larger for heavy skew). [1.5]
n = 10 from heavily skewed population: sampling distribution of x̄ is still skewed, normal approximation poor → z/t p-values unreliable. Alternatives: collect more data, use a non-parametric test (Wilcoxon / sign test), bootstrap the sampling distribution, or transform (log) first. Also note σ unknown → t rather than z. [1.5]'),
  ('00000000-0000-0000-0000-000000000035', null, '[5] Expected (n=400): UPI 200, Card 120, Cash 80. [1]
χ² = (240−200)²/200 + (100−120)²/120 + (60−80)²/80 = 8 + 3.33 + 5 = 16.33. [2]
df = k−1 = 2; critical value at α=0.05 = 5.99. [1]
16.33 > 5.99 → reject H0: the payment-mode mix has changed significantly since 2020 (p < 0.001). Business line: UPI share has grown at the expense of cards and cash — e.g. prioritise UPI offers / infrastructure. [1]
Deduct 0.5 if H0/H1 not stated (H0: 2025 proportions = 2020 proportions).'),
  ('00000000-0000-0000-0000-000000000036', null, '(a) [1] H0: μ_Google = μ_Meta = μ_LinkedIn; H1: at least one mean CPA differs. Factor = channel (one factor), levels = 3, response = CPA, 30 obs per level.
(b) [1.5] SST = Σ(x_ij − grand mean)² = SSB (between: Σ n_j(x̄_j − grand mean)²) + SSW (within: ΣΣ(x_ij − x̄_j)²). MSB = SSB/(k−1) = SSB/2; MSW = SSW/(N−k) = SSW/87; F = MSB/MSW, compared with F(2,87).
(c) [1.5] Normality (of residuals / within each group): Shapiro-Wilk or Q-Q plot. Homogeneity of variance: Levene''s or Bartlett''s test, or box plots. Independence: by design (different campaigns, random assignment, no shared budgets). No extreme outliers: box plots / IQR rule.
(d) [1] Significant F → post-hoc pairwise comparisons (Tukey HSD / Bonferroni) to find WHICH channels differ; report effect sizes. Violations: Welch''s ANOVA for unequal variances; Kruskal-Wallis (non-parametric) for non-normality; log-transform CPA (often right-skewed).'),
  ('00000000-0000-0000-0000-000000000037', null, '(a) [2.5] P(F)=0.001, P(+|F)=0.99, P(+|not F)=0.01.
P(+) = 0.99×0.001 + 0.01×0.999 = 0.00099 + 0.00999 = 0.01098.
P(F|+) = 0.00099 / 0.01098 ≈ 0.090 → about 9%.
(b) [1.5] Only ~9 of every 100 flagged transactions are real fraud; ~91 are false alarms, because genuine transactions vastly outnumber fraud, so even a 1% false-positive rate on 99.9% legit traffic produces many more false alarms than true hits. Base-rate fallacy = ignoring the prior (0.1%) and reading ''99% accurate'' as ''99% of flags are fraud''. Implication: need higher specificity / a second-stage review, and ''accuracy'' is a misleading metric for imbalanced data (precision/recall better).
(c) [1] Naive Bayes applies Bayes'' theorem to classify: P(class|features) ∝ P(class)×Π P(feature_i|class). ''Naive'' = assumes features are conditionally independent given the class (rarely true, but works well in practice, e.g. spam filtering).'),
  ('00000000-0000-0000-0000-000000000038', null, '(a) [2] SE = s/√n = 1.6/√400 = 1.6/20 = 0.08. 95% CI = 7.8 ± 1.96×0.08 = 7.8 ± 0.157 → (7.64, 7.96). (With t(399)=1.966 the bounds are the same to 2 dp — accept either.)
(b) [1] ''We are 95% confident the true mean satisfaction lies between 7.64 and 7.96'' — meaning that 95% of intervals built this way across repeated samples would capture the true mean. NOT: ''there is a 95% probability the mean is in this interval'' / NOT about individual users.
(c) [1.5] n = (z×σ/ME)² = (1.96×1.6/0.1)² = (31.36)² ≈ 983.4 → round UP to 984 respondents.
(d) [0.5] Use t when the population σ is unknown and n is small (rule of thumb n < 30) or whenever σ is estimated by s; at n = 400 the t and z results are practically identical.');

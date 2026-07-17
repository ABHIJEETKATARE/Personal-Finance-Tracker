-- Useful PostgreSQL Queries for Personal Finance Tracker

-- 1. Get total income and expense for a specific user in a specific month and year
SELECT 
    type,
    SUM(amount) as total_amount
FROM transactions
WHERE user_id = 1 
  AND EXTRACT(MONTH FROM date) = 7
  AND EXTRACT(YEAR FROM date) = 2026
GROUP BY type;

-- 2. Get expense breakdown by category for a specific month
SELECT 
    category,
    SUM(amount) as total_spent
FROM transactions
WHERE user_id = 1 
  AND type = 'EXPENSE'
  AND EXTRACT(MONTH FROM date) = 7
  AND EXTRACT(YEAR FROM date) = 2026
GROUP BY category
ORDER BY total_spent DESC;

-- 3. Check budget status (Spent vs Limit) for a user
SELECT 
    b.category,
    b.monthly_limit,
    COALESCE(SUM(t.amount), 0) as spent,
    (b.monthly_limit - COALESCE(SUM(t.amount), 0)) as remaining,
    CASE WHEN COALESCE(SUM(t.amount), 0) > b.monthly_limit THEN true ELSE false END as is_over_budget
FROM budgets b
LEFT JOIN transactions t 
    ON b.user_id = t.user_id 
    AND b.category = t.category 
    AND t.type = 'EXPENSE'
    AND EXTRACT(MONTH FROM t.date) = EXTRACT(MONTH FROM CURRENT_DATE)
    AND EXTRACT(YEAR FROM t.date) = EXTRACT(YEAR FROM CURRENT_DATE)
WHERE b.user_id = 1
GROUP BY b.category, b.monthly_limit;

-- 4. Find the most recent transactions for a user
SELECT * 
FROM transactions 
WHERE user_id = 1 
ORDER BY date DESC, created_at DESC 
LIMIT 10;

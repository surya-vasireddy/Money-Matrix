const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 8080;

// Middleware
app.use(bodyParser.json());
app.use(cors());

// Serve static files from the current directory
app.use(express.static(__dirname));

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'surya123',
    database: 'IncomeTracker'
});

// Handle MySQL connection
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        console.log('Please check if:');
        console.log('1. MySQL is running');
        console.log('2. Password is correct');
        console.log('3. Database "IncomeTracker" exists');
        return;
    }
    console.log('Connected to MySQL database successfully!');
});

// Basic route to test if server is running
app.get('/test', (req, res) => {
    res.json({ status: 'Server is running!' });
});

// Route for the dashboard
app.get('/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// Route for the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'mainpage.html'));
});

// Route for other pages
app.get('/income.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'income.html'));
});

app.get('/expenses.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'expenses.html'));
});

app.get('/savings.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'savings.html'));
});

app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

// Route to Add Income
app.post('/add-income', (req, res) => {
    console.log('Received POST request for /add-income with data:', req.body);
    const { incomeType, amount, incomeDate, source } = req.body;
    const query = 'INSERT INTO income (income_type, amount, income_date, source) VALUES (?, ?, ?, ?)';
    db.query(query, [incomeType, amount, incomeDate, source], (err, results) => {
        if (err) {
            console.error('Error inserting income data:', err);
            res.status(500).json({ error: 'Error inserting income data', details: err.message });
        } else {
            console.log('Income added successfully!');
            res.status(200).send('Income added successfully!');
        }
    });
});

// Route to Add Expense
app.post('/add-expense', (req, res) => {
    console.log('Received POST request for /add-expense with data:', req.body);
    const { expenseType, amount, expenseDate, source } = req.body;
    const query = 'INSERT INTO expenses (expense_type, amount, expense_date, source) VALUES (?, ?, ?, ?)';
    db.query(query, [expenseType, amount, expenseDate, source], (err, results) => {
        if (err) {
            console.error('Error inserting expense data:', err);
            res.status(500).json({ error: 'Error inserting expense data', details: err.message });
        } else {
            console.log('Expense added successfully!');
            res.status(200).send('Expense added successfully!');
        }
    });
});

// Route to delete income
app.delete('/delete-income/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM income WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error deleting income:', err);
            res.status(500).json({ error: 'Error deleting income', details: err.message });
        } else {
            if (results.affectedRows === 0) {
                res.status(404).json({ message: 'Income entry not found.' });
            } else {
                res.status(200).send('Income deleted successfully!');
            }
        }
    });
});

// Route to delete expense
app.delete('/delete-expense/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM expenses WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error deleting expense:', err);
            res.status(500).json({ error: 'Error deleting expense', details: err.message });
        } else {
            if (results.affectedRows === 0) {
                res.status(404).json({ message: 'Expense entry not found.' });
            } else {
                res.status(200).send('Expense deleted successfully!');
            }
        }
    });
});

// Route to Fetch Income History
app.get('/income-history', (req, res) => {
    const query = 'SELECT * FROM income ORDER BY income_date DESC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching income data:', err);
            res.status(500).json({ error: 'Error fetching data', details: err.message });
        } else {
            res.status(200).json(results);
        }
    });
});

// Route to Fetch Expense History
app.get('/expense-history', (req, res) => {
    const query = 'SELECT * FROM expenses ORDER BY expense_date DESC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching expense data:', err);
            res.status(500).json({ error: 'Error fetching data', details: err.message });
        } else {
            res.status(200).json(results);
        }
    });
});

// Dashboard Data Endpoints
app.get('/dashboard-summary', (req, res) => {
    const queries = {
        totalIncome: 'SELECT COALESCE(SUM(amount), 0) as total FROM income',
        totalExpenses: 'SELECT COALESCE(SUM(amount), 0) as total FROM expenses',
        recentTransactions: `
            SELECT 'income' as type, income_type as category, amount, income_date as date 
            FROM income 
            UNION ALL 
            SELECT 'expense' as type, expense_type as category, amount, expense_date as date 
            FROM expenses 
            ORDER BY date DESC 
            LIMIT 5
        `
    };

    Promise.all([
        new Promise((resolve, reject) => {
            db.query(queries.totalIncome, (err, results) => {
                if (err) {
                    console.error('Error fetching total income:', err);
                    reject(new Error('Failed to fetch income data'));
                } else {
                    resolve(results[0].total);
                }
            });
        }),
        new Promise((resolve, reject) => {
            db.query(queries.totalExpenses, (err, results) => {
                if (err) {
                    console.error('Error fetching total expenses:', err);
                    reject(new Error('Failed to fetch expense data'));
                } else {
                    resolve(results[0].total);
                }
            });
        }),
        new Promise((resolve, reject) => {
            db.query(queries.recentTransactions, (err, results) => {
                if (err) {
                    console.error('Error fetching recent transactions:', err);
                    reject(new Error('Failed to fetch transaction data'));
                } else {
                    resolve(results);
                }
            });
        })
    ])
    .then(([totalIncome, totalExpenses, recentTransactions]) => {
        res.json({
            totalIncome,
            totalExpenses,
            balance: totalIncome - totalExpenses,
            recentTransactions
        });
    })
    .catch(error => {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({ 
            error: 'Error fetching dashboard data',
            message: error.message
        });
    });
});

// Route to delete savings goal
app.delete('/delete-savings-goal/:id', (req, res) => {
    console.log('Received DELETE request for /delete-savings-goal with id:', req.params.id);
    const { id } = req.params;
    const query = 'DELETE FROM savings_goals WHERE id = ?';
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error deleting savings goal:', err);
            res.status(500).json({ error: 'Error deleting savings goal', details: err.message });
        } else {
            if (results.affectedRows === 0) {
                res.status(404).json({ message: 'Savings goal not found.' });
            } else {
                console.log('Savings goal deleted successfully!');
                res.status(200).send('Savings goal deleted successfully!');
            }
        }
    });
});

// Route to Fetch Savings Goals
app.get('/savings-goals', (req, res) => {
    console.log('Received GET request for /savings-goals');
    const query = 'SELECT * FROM savings_goals ORDER BY target_date ASC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching savings goals:', err);
            res.status(500).json({ error: 'Error fetching savings goals', details: err.message });
        } else {
            console.log('Savings goals fetched successfully!');
            res.status(200).json(results);
        }
    });
});

// Route to Add Savings Goal
app.post('/add-savings-goal', (req, res) => {
    console.log('Received POST request for /add-savings-goal with data:', req.body);
    const { goalName, targetAmount, currentAmount, targetDate } = req.body;
    const query = 'INSERT INTO savings_goals (goal_name, target_amount, current_amount, target_date) VALUES (?, ?, ?, ?)';
    db.query(query, [goalName, parseFloat(targetAmount), parseFloat(currentAmount), targetDate], (err, results) => {
        if (err) {
            console.error('Error inserting savings goal data:', err);
            res.status(500).json({ error: 'Error inserting savings goal data', details: err.message });
        } else {
            console.log('Savings goal added successfully!');
            res.status(200).send('Savings goal added successfully!');
        }
    });
});

// Monthly Summary Endpoint
app.get('/monthly-summary', (req, res) => {
    console.log('Received request for /monthly-summary');
    const query = `
        SELECT 
            YEAR(income_date) as year,
            MONTH(income_date) as month,
            COALESCE(SUM(amount), 0) as total_income
        FROM income
        GROUP BY YEAR(income_date), MONTH(income_date)
        ORDER BY year DESC, month DESC
        LIMIT 12
    `;

    const expenseQuery = `
        SELECT 
            YEAR(expense_date) as year,
            MONTH(expense_date) as month,
            COALESCE(SUM(amount), 0) as total_expenses
        FROM expenses
        GROUP BY YEAR(expense_date), MONTH(expense_date)
        ORDER BY year DESC, month DESC
        LIMIT 12
    `;

    Promise.all([
        new Promise((resolve, reject) => {
            db.query(query, (err, results) => {
                if (err) {
                    console.error('Error fetching monthly income:', err);
                    reject(new Error('Failed to fetch monthly income data'));
                } else {
                    console.log('Monthly Income Raw Results:', results);
                    resolve(results);
                }
            });
        }),
        new Promise((resolve, reject) => {
            db.query(expenseQuery, (err, results) => {
                if (err) {
                    console.error('Error fetching monthly expenses:', err);
                    reject(new Error('Failed to fetch monthly expense data'));
                } else {
                    console.log('Monthly Expense Raw Results:', results);
                    resolve(results);
                }
            });
        })
    ])
    .then(([incomeData, expenseData]) => {
        const responseData = { 
            incomeData: incomeData || [], 
            expenseData: expenseData || [] 
        };
        console.log('Sending monthly summary response:', responseData);
        res.json(responseData);
    })
    .catch(error => {
        console.error('Error fetching monthly summary:', error);
        res.status(500).json({ 
            error: 'Error fetching monthly summary',
            message: error.message
        });
    });
});

// Error handling for 404 (Not Found)
app.use((req, res) => {
    console.log('404 Error for path:', req.path);
    res.status(404).sendFile(path.join(__dirname, 'mainpage.html'));
});

// Start the Server
app.listen(PORT, '0.0.0.0', (err) => {
    if (err) {
        console.error('Error starting server:', err);
        return;
    }
    console.log(`\nServer running successfully!`);
    console.log(`You can access the application at:`);
    console.log(`- Dashboard: http://localhost:${PORT}/dashboard.html`);
    console.log(`- Main page: http://localhost:${PORT}`);
    console.log(`- Income tracker: http://localhost:${PORT}/income.html`);
    console.log(`- Expense tracker: http://localhost:${PORT}/expenses.html`);
    console.log(`- Savings tracker: http://localhost:${PORT}/savings.html\n`);
});

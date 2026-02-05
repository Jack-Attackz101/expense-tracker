// Expense Tracker Logic
class ExpenseTracker {
    constructor() {
        this.expenses = this.loadExpenses();
        this.init();
    }

    init() {
        this.renderExpenses();
        this.updateStats();
        this.updateCategoryBreakdown();
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.getElementById('expenseForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addExpense();
        });

        document.getElementById('clearAll').addEventListener('click', () => {
            if (confirm('Delete all expenses?')) {
                this.expenses = [];
                this.saveExpenses();
                this.renderExpenses();
                this.updateStats();
                this.updateCategoryBreakdown();
            }
        });
    }

    addExpense() {
        const amount = parseFloat(document.getElementById('amount').value);
        const category = document.getElementById('category').value;
        const description = document.getElementById('description').value;

        const expense = {
            id: Date.now(),
            amount,
            category,
            description,
            date: new Date().toISOString()
        };

        this.expenses.unshift(expense);
        this.saveExpenses();
        this.renderExpenses();
        this.updateStats();
        this.updateCategoryBreakdown();

        // Reset form
        document.getElementById('expenseForm').reset();
    }

    deleteExpense(id) {
        this.expenses = this.expenses.filter(e => e.id !== id);
        this.saveExpenses();
        this.renderExpenses();
        this.updateStats();
        this.updateCategoryBreakdown();
    }

    renderExpenses() {
        const list = document.getElementById('expensesList');
        
        if (this.expenses.length === 0) {
            list.innerHTML = '<p class="text-gray-500 text-center py-8">No expenses yet. Add one above!</p>';
            return;
        }

        list.innerHTML = this.expenses.map(expense => {
            const date = new Date(expense.date);
            const formattedDate = date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            return `
                <div class="flex justify-between items-center p-4 bg-dark-bg border border-dark-border rounded-lg hover:border-white transition-colors">
                    <div class="flex-1">
                        <div class="flex items-center gap-2 mb-1">
                            <span class="font-medium">${expense.category}</span>
                            ${expense.description ? `<span class="text-gray-400 text-sm">· ${expense.description}</span>` : ''}
                        </div>
                        <p class="text-sm text-gray-400">${formattedDate}</p>
                    </div>
                    <div class="flex items-center gap-4">
                        <span class="text-xl font-bold">$${expense.amount.toFixed(2)}</span>
                        <button 
                            onclick="tracker.deleteExpense(${expense.id})"
                            class="text-gray-400 hover:text-red-500 transition-colors"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    updateStats() {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        const totalToday = this.expenses
            .filter(e => new Date(e.date) >= today)
            .reduce((sum, e) => sum + e.amount, 0);

        const totalWeek = this.expenses
            .filter(e => new Date(e.date) >= weekAgo)
            .reduce((sum, e) => sum + e.amount, 0);

        const totalMonth = this.expenses
            .filter(e => new Date(e.date) >= monthStart)
            .reduce((sum, e) => sum + e.amount, 0);

        document.getElementById('totalToday').textContent = `$${totalToday.toFixed(2)}`;
        document.getElementById('totalWeek').textContent = `$${totalWeek.toFixed(2)}`;
        document.getElementById('totalMonth').textContent = `$${totalMonth.toFixed(2)}`;
    }

    updateCategoryBreakdown() {
        const breakdown = {};
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

        this.expenses
            .filter(e => new Date(e.date) >= monthStart)
            .forEach(expense => {
                breakdown[expense.category] = (breakdown[expense.category] || 0) + expense.amount;
            });

        const total = Object.values(breakdown).reduce((sum, amount) => sum + amount, 0);
        const container = document.getElementById('categoryBreakdown');

        if (total === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center">No expenses this month</p>';
            return;
        }

        const categoryEmojis = {
            'Food': '🍔',
            'Transport': '🚗',
            'Entertainment': '🎮',
            'Bills': '💸',
            'Shopping': '🛍️',
            'Other': '📦'
        };

        container.innerHTML = Object.entries(breakdown)
            .sort((a, b) => b[1] - a[1])
            .map(([category, amount]) => {
                const percentage = ((amount / total) * 100).toFixed(1);
                return `
                    <div class="space-y-2">
                        <div class="flex justify-between items-center">
                            <span class="flex items-center gap-2">
                                <span>${categoryEmojis[category] || '📦'}</span>
                                <span>${category}</span>
                            </span>
                            <span class="font-bold">$${amount.toFixed(2)}</span>
                        </div>
                        <div class="w-full bg-dark-bg rounded-full h-2">
                            <div class="bg-white rounded-full h-2 transition-all" style="width: ${percentage}%"></div>
                        </div>
                    </div>
                `;
            }).join('');
    }

    saveExpenses() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }

    loadExpenses() {
        const stored = localStorage.getItem('expenses');
        return stored ? JSON.parse(stored) : [];
    }
}

// Initialize
const tracker = new ExpenseTracker();

// Finance Tracker - JavaScript

class FinanceTracker {
    constructor() {
        this.transactions = [];
        this.currentFilter = 'all';
        this.storageKey = 'financeTrackerData';
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.setupEventListeners();
        this.setDateToday();
        this.render();
    }

    setupEventListeners() {
        // Form submission
        const form = document.getElementById('transactionForm');
        form.addEventListener('submit', (e) => this.handleAddTransaction(e));

        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e));
        });

        // Clear all button
        const clearBtn = document.getElementById('clearAllBtn');
        clearBtn.addEventListener('click', () => this.clearAllTransactions());
    }

    setDateToday() {
        const dateInput = document.getElementById('date');
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }

    handleAddTransaction(e) {
        e.preventDefault();

        const description = document.getElementById('description');
        const amount = document.getElementById('amount');
        const category = document.getElementById('category');
        const date = document.getElementById('date');

        const transaction = {
            id: Date.now(),
            description: description.value,
            amount: parseFloat(amount.value),
            category: category.value,
            date: date.value,
            type: category.value === 'daromad' ? 'income' : 'expense'
        };

        this.transactions.push(transaction);
        this.saveToStorage();
        this.render();

        // Reset form
        e.target.reset();
        this.setDateToday();

        // Show success message
        this.showNotification('Tranzaksiya muvaffaqiyatli qo\'shildi!');
    }

    handleFilter(e) {
        // Remove active class from all buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Add active class to clicked button
        e.target.classList.add('active');

        // Update filter and render
        this.currentFilter = e.target.dataset.filter;
        this.render();
    }

    deleteTransaction(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.saveToStorage();
        this.render();
        this.showNotification('Tranzaksiya o\'chirildi');
    }

    clearAllTransactions() {
        if (confirm('Barcha tranzaksiyalarni o\'chirishni xohlaysizmi? Bu amalni qaytarib bo\'lmaydi.')) {
            this.transactions = [];
            this.saveToStorage();
            this.render();
            this.showNotification('Barcha tranzaksiyalar o\'chirildi');
        }
    }

    getFilteredTransactions() {
        if (this.currentFilter === 'all') {
            return this.transactions;
        }
        if (this.currentFilter === 'daromad') {
            return this.transactions.filter(t => t.type === 'income');
        }
        if (this.currentFilter === 'expense') {
            return this.transactions.filter(t => t.type === 'expense');
        }
        return this.transactions;
    }

    calculateTotals() {
        let totalIncome = 0;
        let totalExpense = 0;

        this.transactions.forEach(t => {
            if (t.type === 'income') {
                totalIncome += t.amount;
            } else {
                totalExpense += t.amount;
            }
        });

        return {
            balance: totalIncome - totalExpense,
            income: totalIncome,
            expense: totalExpense
        };
    }

    updateDashboard() {
        const totals = this.calculateTotals();

        document.getElementById('totalBalance').textContent = 
            `${totals.balance.toFixed(2)} UZS`;
        document.getElementById('totalIncome').textContent = 
            `${totals.income.toFixed(2)} UZS`;
        document.getElementById('totalExpense').textContent = 
            `${totals.expense.toFixed(2)} UZS`;

        // Update balance card color based on value
        const balanceCard = document.querySelector('.dashboard-card.balance');
        if (totals.balance >= 0) {
            balanceCard.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        } else {
            balanceCard.style.background = 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)';
        }
    }

    renderTransactions() {
        const listContainer = document.getElementById('transactionsList');
        const filteredTransactions = this.getFilteredTransactions();

        if (filteredTransactions.length === 0) {
            listContainer.innerHTML = '<p class="empty-message">Tranzaksiyalar yo\'q</p>';
            return;
        }

        // Sort transactions by date (newest first)
        const sorted = filteredTransactions.sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );

        listContainer.innerHTML = sorted.map(transaction => `
            <div class="transaction-item ${transaction.type}">
                <div class="transaction-info">
                    <div class="transaction-category">${this.getCategoryEmoji(transaction.category)} ${this.getCategoryName(transaction.category)}</div>
                    <div class="transaction-description">${transaction.description}</div>
                    <div class="transaction-date">${this.formatDate(transaction.date)}</div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)} UZS
                </div>
                <button class="delete-btn" onclick="financeTracker.deleteTransaction(${transaction.id})">O'chirish</button>
            </div>
        `).join('');
    }

    getCategoryEmoji(category) {
        const emojis = {
            'daromad': '📈',
            'ozon': '🛒',
            'yemak': '🍽️',
            'transport': '🚗',
            'energiya': '⚡',
            'sog\'liq': '🏥',
            'boshqa': '📌'
        };
        return emojis[category] || '📌';
    }

    getCategoryName(category) {
        const names = {
            'daromad': 'Daromad',
            'ozon': 'Ozon',
            'yemak': 'Ovqat-ichimlik',
            'transport': 'Transport',
            'energiya': 'Energiya',
            'sog\'liq': 'Sog\'liq',
            'boshqa': 'Boshqa'
        };
        return names[category] || 'Noma\'lum';
    }

    formatDate(dateString) {
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('uz-UZ', options);
    }

    showNotification(message) {
        // Simple notification (you can enhance this)
        console.log(message);
        // Optional: Add a visual notification here
    }

    render() {
        this.updateDashboard();
        this.renderTransactions();
        this.updateClearButton();
    }

    updateClearButton() {
        const clearBtn = document.getElementById('clearAllBtn');
        if (this.transactions.length > 0) {
            clearBtn.style.display = 'block';
        } else {
            clearBtn.style.display = 'none';
        }
    }

    saveToStorage() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.transactions));
        } catch (e) {
            console.error('Saqlashda xato:', e);
            alert('Ma\'lumotlarni saqlashda xato yuz berdi');
        }
    }

    loadFromStorage() {
        try {
            const data = localStorage.getItem(this.storageKey);
            this.transactions = data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Yuklanishda xato:', e);
            this.transactions = [];
        }
    }
}

// Initialize Finance Tracker when DOM is loaded
let financeTracker;
document.addEventListener('DOMContentLoaded', () => {
    financeTracker = new FinanceTracker();
});

// ============================================
// PERPUSTAKAAN BABY PINK - MAIN SCRIPT
// Gloria Marceledinia Jenni Ngadha (230030389)
// ============================================

// Cek session login
let currentUser = null;

// Inisialisasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    checkSession();
    initDatabase();
    showSection('home');
    updateStatistics();
    setupEventListeners();
});

// Cek session
function checkSession() {
    const user = localStorage.getItem('currentUser') || sessionStorage.getItem('currentUser');
    
    if (!user) {
        // Belum login, redirect ke halaman login
        window.location.href = 'login.html';
        return;
    }
    
    currentUser = JSON.parse(user);
    updateUIForUser();
}

// Update UI berdasarkan role
function updateUIForUser() {
    document.getElementById('userDisplayName').textContent = currentUser.name;
    const roleBadge = document.getElementById('userRole');
    roleBadge.textContent = currentUser.role === 'admin' ? 'Admin' : 'Pengunjung';
    roleBadge.className = `role-badge ${currentUser.role}`;
    
    document.getElementById('welcomeMessage').innerHTML = `
        <i class="fas fa-hand-peace"></i> Selamat datang, <strong>${currentUser.name}</strong>!
    `;
    
    // Tampilkan/sembunyikan menu admin
    const adminMenus = document.querySelectorAll('#reportMenu, #quickAddBtn, .admin-only');
    if (currentUser.role === 'admin') {
        adminMenus.forEach(el => el.style.display = 'block');
    } else {
        adminMenus.forEach(el => el.style.display = 'none');
    }
}

// Logout
function logout() {
    Swal.fire({
        title: 'Logout',
        text: 'Apakah Anda yakin ingin keluar?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#ffb6c1',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Ya, logout',
        cancelButtonText: 'Batal'
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.removeItem('currentUser');
            sessionStorage.removeItem('currentUser');
            window.location.href = 'login.html';
        }
    });
}

// Toggle menu mobile
document.getElementById('menuToggle').addEventListener('click', function() {
    document.getElementById('navMenu').classList.toggle('active');
});

// Show section
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    
    document.querySelectorAll('.nav-menu a').forEach(a => a.classList.remove('active'));
    const activeLink = Array.from(document.querySelectorAll('.nav-menu a')).find(
        a => a.getAttribute('onclick')?.includes(sectionId)
    );
    if (activeLink) activeLink.classList.add('active');
    
    if (sectionId === 'books') displayBooks(db.books);
    if (sectionId === 'borrow') {
        updateBookSelect();
        displayBorrowings();
    }
    if (sectionId === 'reports') loadReports();
}

// ============================================
// DATABASE
// ============================================

let db = {
    books: [],
    transactions: [],
    members: []
};

// Inisialisasi database
function initDatabase() {
    loadData();
    if (db.books.length === 0) seedBooks();
    if (db.members.length === 0) seedMembers();
    saveData();
}

// Seed data
function seedBooks() {
    db.books = [
        { code: 'B001', title: 'Pemrograman Web', author: 'Budi', year: 2023, category: 'Teknologi', stock: 10, available: 10, status: 'tersedia' },
        { code: 'B002', title: 'Belajar JavaScript', author: 'Ani', year: 2024, category: 'Teknologi', stock: 8, available: 8, status: 'tersedia' },
        { code: 'B003', title: 'Laskar Pelangi', author: 'Andrea Hirata', year: 2005, category: 'Novel', stock: 5, available: 5, status: 'tersedia' },
        { code: 'B004', title: 'Filosofi Teras', author: 'Henry', year: 2018, category: 'Non-Fiksi', stock: 7, available: 7, status: 'tersedia' },
        { code: 'B005', title: 'Dasar Database', author: 'Citra', year: 2022, category: 'Teknologi', stock: 6, available: 6, status: 'tersedia' }
    ];
}

function seedMembers() {
    db.members = [
        { id: 'M001', name: 'Ahmad Fauzi', phone: '08123456789' },
        { id: 'M002', name: 'Siti Nurhaliza', phone: '08234567890' },
        { id: 'M003', name: 'Bambang', phone: '08345678901' }
    ];
}

// Load/save data
function loadData() {
    db.books = JSON.parse(localStorage.getItem('perpustakaan_books')) || [];
    db.transactions = JSON.parse(localStorage.getItem('perpustakaan_transactions')) || [];
    db.members = JSON.parse(localStorage.getItem('perpustakaan_members')) || [];
}

function saveData() {
    localStorage.setItem('perpustakaan_books', JSON.stringify(db.books));
    localStorage.setItem('perpustakaan_transactions', JSON.stringify(db.transactions));
    localStorage.setItem('perpustakaan_members', JSON.stringify(db.members));
}

// ============================================
// BOOKS FUNCTIONS
// ============================================

function displayBooks(books) {
    const bookList = document.getElementById('bookList');
    
    if (books.length === 0) {
        bookList.innerHTML = '<div class="no-books">Tidak ada buku</div>';
        return;
    }
    
    let html = '';
    books.forEach(book => {
        const adminActions = (currentUser.role === 'admin') ? `
            <div class="book-actions">
                <button onclick="editBook('${book.code}')" class="btn-edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button onclick="deleteBook('${book.code}')" class="btn-delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        ` : '';
        
        html += `
            <div class="book-card">
                <div class="book-header">
                    <h3>${book.title}</h3>
                    ${adminActions}
                </div>
                <div class="book-details">
                    <p><i class="fas fa-barcode"></i> ${book.code}</p>
                    <p><i class="fas fa-user"></i> ${book.author}</p>
                    <p><i class="fas fa-calendar"></i> ${book.year}</p>
                    <p><i class="fas fa-tag"></i> ${book.category}</p>
                    <p><i class="fas fa-cubes"></i> Stok: ${book.available}/${book.stock}</p>
                    <span class="status-badge ${book.available > 0 ? 'tersedia' : 'dipinjam'}">
                        ${book.available > 0 ? 'Tersedia' : 'Dipinjam'}
                    </span>
                </div>
            </div>
        `;
    });
    
    bookList.innerHTML = html;
}

function searchBooks() {
    const query = document.getElementById('searchBook').value.toLowerCase();
    const filtered = db.books.filter(book => 
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query)
    );
    displayBooks(filtered);
}

function filterBooks(status) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (status === 'all') displayBooks(db.books);
    else if (status === 'tersedia') displayBooks(db.books.filter(b => b.available > 0));
    else displayBooks(db.books.filter(b => b.available === 0));
}

function addBook(event) {
    event.preventDefault();
    
    if (currentUser.role !== 'admin') {
        Swal.fire('Akses Ditolak', 'Hanya admin yang bisa menambah buku', 'error');
        return;
    }
    
    const newBook = {
        code: document.getElementById('bookCode').value,
        title: document.getElementById('bookTitle').value,
        author: document.getElementById('bookAuthor').value,
        year: document.getElementById('bookYear').value,
        category: document.getElementById('bookCategory').value,
        stock: parseInt(document.getElementById('bookStock').value),
        available: parseInt(document.getElementById('bookStock').value),
        status: 'tersedia'
    };
    
    if (db.books.some(b => b.code === newBook.code)) {
        Swal.fire('Error', 'Kode buku sudah ada', 'error');
        return;
    }
    
    db.books.push(newBook);
    saveData();
    
    Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: 'Buku ditambahkan',
        timer: 1500,
        showConfirmButton: false
    });
    
    event.target.reset();
    showSection('books');
    displayBooks(db.books);
    updateStatistics();
}

function editBook(code) {
    if (currentUser.role !== 'admin') {
        Swal.fire('Akses Ditolak', 'Hanya admin yang bisa mengedit buku', 'error');
        return;
    }
    
    const book = db.books.find(b => b.code === code);
    if (!book) return;
    
    document.getElementById('bookCode').value = book.code;
    document.getElementById('bookTitle').value = book.title;
    document.getElementById('bookAuthor').value = book.author;
    document.getElementById('bookYear').value = book.year;
    document.getElementById('bookCategory').value = book.category;
    document.getElementById('bookStock').value = book.stock;
    document.getElementById('editCode').value = code;
    
    document.querySelector('#addBook h2').innerHTML = 'Edit Buku';
    document.getElementById('cancelBtn').style.display = 'block';
    showSection('addBook');
}

function deleteBook(code) {
    if (currentUser.role !== 'admin') {
        Swal.fire('Akses Ditolak', 'Hanya admin yang bisa menghapus buku', 'error');
        return;
    }
    
    Swal.fire({
        title: 'Hapus Buku?',
        text: 'Data akan dihapus permanen',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ffb6c1',
        confirmButtonText: 'Ya, hapus',
        cancelButtonText: 'Batal'
    }).then((result) => {
        if (result.isConfirmed) {
            db.books = db.books.filter(b => b.code !== code);
            saveData();
            displayBooks(db.books);
            updateStatistics();
            Swal.fire('Terhapus', 'Buku berhasil dihapus', 'success');
        }
    });
}

function resetForm() {
    document.getElementById('bookForm').reset();
    document.getElementById('editCode').value = '';
    document.querySelector('#addBook h2').innerHTML = 'Tambah Buku';
    document.getElementById('cancelBtn').style.display = 'none';
}

// ============================================
// BORROW FUNCTIONS
// ============================================

function updateBookSelect() {
    const select = document.getElementById('bookSelect');
    const available = db.books.filter(b => b.available > 0);
    
    let options = '<option value="">-- Pilih Buku --</option>';
    available.forEach(book => {
        options += `<option value="${book.code}" data-title="${book.title}" data-author="${book.author}">
            ${book.code} - ${book.title} (Stok: ${book.available})
        </option>`;
    });
    
    select.innerHTML = options;
}

function updateBookInfo() {
    const select = document.getElementById('bookSelect');
    const info = document.getElementById('bookInfo');
    const option = select.options[select.selectedIndex];
    
    if (option.value) {
        info.innerHTML = `
            <p><strong>Judul:</strong> ${option.getAttribute('data-title')}</p>
            <p><strong>Pengarang:</strong> ${option.getAttribute('data-author')}</p>
        `;
    } else {
        info.innerHTML = '';
    }
}

function borrowBook(event) {
    event.preventDefault();
    
    const memberId = document.getElementById('memberId').value;
    const memberName = document.getElementById('memberName').value;
    const bookCode = document.getElementById('bookSelect').value;
    const borrowDate = document.getElementById('borrowDate').value;
    const returnDate = document.getElementById('returnDate').value;
    
    if (!bookCode) {
        Swal.fire('Pilih Buku', 'Silakan pilih buku yang akan dipinjam', 'warning');
        return;
    }
    
    const book = db.books.find(b => b.code === bookCode);
    if (!book || book.available <= 0) {
        Swal.fire('Error', 'Buku tidak tersedia', 'error');
        return;
    }
    
    book.available--;
    book.status = book.available > 0 ? 'tersedia' : 'dipinjam';
    
    const transaction = {
        id: 'TRX' + Date.now(),
        memberId,
        memberName,
        bookCode,
        bookTitle: book.title,
        borrowDate,
        returnDate,
        status: 'dipinjam',
        createdAt: new Date().toISOString()
    };
    
    db.transactions.push(transaction);
    
    // Log aktivitas untuk laporan
    logActivity(memberName, 'meminjam', book.title);
    
    saveData();
    
    Swal.fire({
        icon: 'success',
        title: 'Berhasil',
        text: 'Buku berhasil dipinjam',
        timer: 1500,
        showConfirmButton: false
    });
    
    event.target.reset();
    updateBookSelect();
    displayBorrowings();
    updateStatistics();
    setDefaultDates();
}

function displayBorrowings() {
    const list = document.getElementById('borrowList');
    const active = db.transactions.filter(t => t.status === 'dipinjam');
    
    if (active.length === 0) {
        list.innerHTML = '<p>Tidak ada peminjaman aktif</p>';
        return;
    }
    
    let html = '';
    active.forEach(t => {
        html += `
            <div class="borrow-item">
                <p><strong>${t.memberName}</strong> (${t.memberId})</p>
                <p>Buku: ${t.bookTitle}</p>
                <p>Pinjam: ${new Date(t.borrowDate).toLocaleDateString()}</p>
                <p>Kembali: ${new Date(t.returnDate).toLocaleDateString()}</p>
                <button onclick="returnBook('${t.id}')" class="return-btn">
                    <i class="fas fa-undo-alt"></i> Kembalikan
                </button>
            </div>
        `;
    });
    
    list.innerHTML = html;
}

function returnBook(transactionId) {
    const transaction = db.transactions.find(t => t.id === transactionId);
    if (!transaction) return;
    
    Swal.fire({
        title: 'Kembalikan Buku',
        text: `Apakah buku "${transaction.bookTitle}" sudah dikembalikan?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#ffb6c1',
        confirmButtonText: 'Ya, sudah kembali',
        cancelButtonText: 'Batal'
    }).then((result) => {
        if (result.isConfirmed) {
            transaction.status = 'dikembalikan';
            transaction.returnedAt = new Date().toISOString();
            
            const book = db.books.find(b => b.code === transaction.bookCode);
            if (book) {
                book.available++;
                book.status = 'tersedia';
            }
            
            // Log aktivitas
            logActivity(transaction.memberName, 'mengembalikan', transaction.bookTitle);
            
            saveData();
            
            displayBorrowings();
            updateBookSelect();
            updateStatistics();
            
            Swal.fire('Berhasil', 'Buku dikembalikan', 'success');
        }
    });
}

// ============================================
// REPORTS FUNCTIONS (Admin Only)
// ============================================

function logActivity(user, action, item) {
    const activities = JSON.parse(localStorage.getItem('perpustakaan_activities')) || [];
    activities.push({
        time: new Date().toISOString(),
        user,
        action,
        item
    });
    localStorage.setItem('perpustakaan_activities', JSON.stringify(activities));
}

function loadReports() {
    if (currentUser.role !== 'admin') return;
    
    // Update summary
    document.getElementById('reportTotalBooks').textContent = db.books.length;
    document.getElementById('reportActiveLoans').textContent = db.transactions.filter(t => t.status === 'dipinjam').length;
    document.getElementById('reportReturned').textContent = db.transactions.filter(t => t.status === 'dikembalikan').length;
    
    const activities = JSON.parse(localStorage.getItem('perpustakaan_activities')) || [];
    const uniqueVisitors = new Set(activities.map(a => a.user)).size;
    document.getElementById('reportVisitors').textContent = uniqueVisitors;
    
    // Tampilkan transaksi terbaru
    const tbody = document.getElementById('reportBody');
    let html = '';
    
    db.transactions.slice(-10).reverse().forEach((t, i) => {
        html += `
            <tr>
                <td>${i+1}</td>
                <td>${new Date(t.borrowDate).toLocaleDateString()}</td>
                <td>${t.memberName}</td>
                <td>${t.bookTitle}</td>
                <td>${t.status === 'dipinjam' ? 'Pinjam' : 'Kembali'}</td>
                <td><span class="status-badge ${t.status}">${t.status}</span></td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html || '<tr><td colspan="6">Tidak ada data</td></tr>';
}

function exportReport() {
    let csv = 'No,Tanggal,Nama,Buku,Jenis,Status\n';
    
    db.transactions.forEach((t, i) => {
        csv += `${i+1},${new Date(t.borrowDate).toLocaleDateString()},${t.memberName},${t.bookTitle},${t.status === 'dipinjam' ? 'Pinjam' : 'Kembali'},${t.status}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    
    Swal.fire('Berhasil', 'Laporan diunduh', 'success');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function updateStatistics() {
    const stats = {
        totalBooks: db.books.length,
        totalMembers: db.members.length,
        borrowedBooks: db.transactions.filter(t => t.status === 'dipinjam').length,
        availableBooks: db.books.reduce((sum, b) => sum + b.available, 0)
    };
    
    document.getElementById('totalBooks').textContent = stats.totalBooks;
    document.getElementById('totalMembers').textContent = stats.totalMembers;
    document.getElementById('booksBorrowed').textContent = stats.borrowedBooks;
    document.getElementById('booksAvailable').textContent = stats.availableBooks;
}

function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0];
    
    document.getElementById('borrowDate').value = today;
    document.getElementById('returnDate').value = nextWeek;
}

function setupEventListeners() {
    setDefaultDates();
}
const links = document.querySelectorAll('.sub-categories a');
const products = document.querySelectorAll('.product-card');
const grid = document.querySelector('.product-grid');

links.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();

        // active underline
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        const filter = link.dataset.filter;

        // Layout rule:
        // All → normal layout
        // Sub-category → 3 then wrap to 2
        if (filter === 'all') {
            grid.classList.remove('sub-layout');
        } else {
            grid.classList.add('sub-layout');
        }

        // Filtering
        products.forEach(product => {
            if (filter === 'all' || product.dataset.category === filter) {
                product.style.display = 'block';
            } else {
                product.style.display = 'none';
            }
        });
    });
});

/* ==========================================================================
   GALLERY.JS — filterable gallery + "load more" pagination
   Used only on gallery.html
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const loadMoreBtn = document.getElementById('loadMoreBtn');

  const BATCH_SIZE = 9;
  let currentFilter = 'all';
  let visibleCount = BATCH_SIZE;

  function applyFilterAndPaging() {
    const matches = Array.from(galleryItems).filter(item =>
      currentFilter === 'all' || item.getAttribute('data-category') === currentFilter
    );

    galleryItems.forEach(item => item.classList.add('hide'));

    matches.forEach((item, i) => {
      if (i < visibleCount) {
        item.classList.remove('hide');
      }
    });

    if (loadMoreBtn) {
      loadMoreBtn.style.display = matches.length > visibleCount ? 'inline-flex' : 'none';
    }
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.getAttribute('data-filter');
      visibleCount = BATCH_SIZE;
      applyFilterAndPaging();
    });
  });

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      visibleCount += BATCH_SIZE;
      applyFilterAndPaging();
    });
  }

  applyFilterAndPaging();
});

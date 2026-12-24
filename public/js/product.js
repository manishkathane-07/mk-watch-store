(function () {
  const form = document.getElementById('review-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const slug = form.getAttribute('data-slug');
    const fd = new FormData(form);
    try {
      const res = await MK.api(`/api/products/${encodeURIComponent(slug)}/reviews`, {
        method: 'POST',
        body: {
          rating: Number(fd.get('rating')),
          title: fd.get('title'),
          comment: fd.get('comment'),
        },
      });
      MK.toast(res.message, 'success');
      setTimeout(() => window.location.reload(), 650);
    } catch (err) {
      MK.toast(err.message, 'error');
    }
  });
})();

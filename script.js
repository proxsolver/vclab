/* =========================================================
   ISOLIMIT Investment Memo — Interactions
   - Scroll snap awareness
   - Reveal animation
   - Side nav sync
   - Chart.js lazy init (Intersection Observer)
   - Modal
   ========================================================= */

(() => {
  'use strict';

  const deck = document.querySelector('.deck');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const navDots = Array.from(document.querySelectorAll('.nav-dot'));

  /* ---------- Active slide & reveal ---------- */
  const activateSlide = (target) => {
    slides.forEach(s => s.classList.remove('is-active'));
    target.classList.add('is-active');

    const id = target.id;
    navDots.forEach(dot => {
      dot.classList.toggle('active', dot.getAttribute('href') === `#${id}`);
    });
  };

  const slideObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
        activateSlide(entry.target);

        // 슬라이드별 트리거 (차트 등)
        const trigger = entry.target.dataset.trigger;
        if (trigger && triggers[trigger]) {
          triggers[trigger](entry.target);
        }
      }
    });
  }, {
    root: deck,
    threshold: [0.6]
  });

  slides.forEach(s => slideObserver.observe(s));

  // 첫 로드시 1번 슬라이드 활성화
  if (slides[0]) activateSlide(slides[0]);

  /* ---------- Side nav dot click ---------- */
  navDots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = dot.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (target && deck) {
        deck.scrollTo({
          top: target.offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ---------- Keyboard navigation ---------- */
  document.addEventListener('keydown', (e) => {
    const current = slides.find(s => s.classList.contains('is-active'));
    if (!current) return;
    const idx = slides.indexOf(current);

    if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
      e.preventDefault();
      const next = slides[Math.min(idx + 1, slides.length - 1)];
      deck.scrollTo({ top: next.offsetTop, behavior: 'smooth' });
    } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
      e.preventDefault();
      const prev = slides[Math.max(idx - 1, 0)];
      deck.scrollTo({ top: prev.offsetTop, behavior: 'smooth' });
    } else if (e.key === 'Home') {
      deck.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      deck.scrollTo({ top: slides[slides.length - 1].offsetTop, behavior: 'smooth' });
    }
  });

  /* =========================================================
     Chart.js Initializers
     ========================================================= */
  const chartInstances = {};

  const initFinancialChart = () => {
    const canvas = document.getElementById('chart-financial');
    if (!canvas || chartInstances.financial) return;

    const ctx = canvas.getContext('2d');
    const gradRevenue = ctx.createLinearGradient(0, 0, 0, 480);
    gradRevenue.addColorStop(0, 'rgba(68,193,196,0.6)');
    gradRevenue.addColorStop(1, 'rgba(68,193,196,0.0)');

    const gradProfit = ctx.createLinearGradient(0, 0, 0, 480);
    gradProfit.addColorStop(0, 'rgba(124,92,255,0.5)');
    gradProfit.addColorStop(1, 'rgba(124,92,255,0.0)');

    chartInstances.financial = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['2018E', '2019E', '2020E', '2021E', '2022E'],
        datasets: [
          {
            label: '매출액 (백만 ￥)',
            data: [6, 54, 154, 254, 354],
            borderColor: '#44c1c4',
            backgroundColor: gradRevenue,
            borderWidth: 3,
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#44c1c4',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 9
          },
          {
            label: '당기순이익 (백만 ￥)',
            data: [-8.4, 16.4, 57.9, 95.5, 133.1],
            borderColor: '#7c5cff',
            backgroundColor: gradProfit,
            borderWidth: 3,
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#7c5cff',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 9
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1800, easing: 'easeOutQuart' },
        plugins: {
          legend: {
            labels: {
              color: '#e8edf7',
              font: { family: 'Inter, Pretendard', size: 14, weight: '600' },
              padding: 20,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            backgroundColor: 'rgba(10,16,36,0.95)',
            borderColor: '#44c1c4',
            borderWidth: 1,
            padding: 14,
            titleColor: '#44c1c4',
            bodyColor: '#fff',
            titleFont: { family: 'Inter', size: 13, weight: '600' },
            bodyFont: { family: 'Inter', size: 14 }
          }
        },
        scales: {
          x: {
            ticks: { color: '#b6c0d6', font: { family: 'Inter', size: 13 } },
            grid: { color: 'rgba(255,255,255,0.05)' }
          },
          y: {
            ticks: { color: '#b6c0d6', font: { family: 'Inter', size: 13 } },
            grid: { color: 'rgba(255,255,255,0.05)' }
          }
        }
      }
    });
  };

  const initMarketChart = () => {
    const canvas = document.getElementById('chart-market');
    if (!canvas || chartInstances.market) return;

    chartInstances.market = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['수입 의존 (현재)', '국산 대체 가능 시장 (TAM)'],
        datasets: [{
          data: [25, 75],
          backgroundColor: [
            'rgba(255,255,255,0.08)',
            '#44c1c4'
          ],
          borderColor: ['rgba(255,255,255,0.1)', '#6ee7ea'],
          borderWidth: 2,
          hoverOffset: 12
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        animation: { duration: 1600, easing: 'easeOutQuart' },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#e8edf7',
              font: { family: 'Pretendard', size: 14, weight: '600' },
              padding: 18,
              usePointStyle: true
            }
          },
          tooltip: {
            backgroundColor: 'rgba(10,16,36,0.95)',
            borderColor: '#44c1c4',
            borderWidth: 1,
            padding: 14,
            titleColor: '#44c1c4',
            bodyColor: '#fff',
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%`
            }
          }
        }
      }
    });
  };

  const initEquityChart = () => {
    const canvas = document.getElementById('chart-equity');
    if (!canvas || chartInstances.equity) return;

    chartInstances.equity = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['준 왕 (CEO)', '진 우 (CTO)', '티안 마', 'A조합', 'B조합', '시그마 1호'],
        datasets: [
          {
            label: '투자 전 (%)',
            data: [49.00, 34.00, 17.00, 0, 0, 0],
            backgroundColor: 'rgba(255,255,255,0.15)',
            borderColor: 'rgba(255,255,255,0.3)',
            borderWidth: 1,
            borderRadius: 6
          },
          {
            label: '투자 후 (%)',
            data: [44.01, 30.54, 15.27, 2.69, 2.69, 4.80],
            backgroundColor: '#44c1c4',
            borderColor: '#6ee7ea',
            borderWidth: 1,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1500, easing: 'easeOutQuart' },
        plugins: {
          legend: {
            labels: {
              color: '#e8edf7',
              font: { family: 'Pretendard', size: 14, weight: '600' },
              padding: 18,
              usePointStyle: true
            }
          },
          tooltip: {
            backgroundColor: 'rgba(10,16,36,0.95)',
            borderColor: '#44c1c4',
            borderWidth: 1,
            padding: 14,
            titleColor: '#44c1c4',
            bodyColor: '#fff'
          }
        },
        scales: {
          x: {
            ticks: { color: '#b6c0d6', font: { family: 'Pretendard', size: 12 } },
            grid: { display: false }
          },
          y: {
            ticks: {
              color: '#b6c0d6',
              font: { family: 'Inter', size: 12 },
              callback: (v) => v + '%'
            },
            grid: { color: 'rgba(255,255,255,0.05)' }
          }
        }
      }
    });
  };

  const initTAMChart = () => {
    const canvas = document.getElementById('chart-tam');
    if (!canvas || chartInstances.tam) return;

    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 400);
    grad.addColorStop(0, 'rgba(68,193,196,0.7)');
    grad.addColorStop(1, 'rgba(68,193,196,0.05)');

    chartInstances.tam = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['2018', '2019', '2020', '2021', '2022'],
        datasets: [{
          label: 'TAM (억 USD) · CAGR 25%',
          data: [6.4, 8.0, 10.0, 12.5, 15.6],
          borderColor: '#44c1c4',
          backgroundColor: grad,
          borderWidth: 3,
          tension: 0.45,
          fill: true,
          pointBackgroundColor: '#44c1c4',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1800, easing: 'easeOutQuart' },
        plugins: {
          legend: {
            labels: { color: '#e8edf7', font: { family: 'Pretendard', size: 14, weight: '600' } }
          },
          tooltip: {
            backgroundColor: 'rgba(10,16,36,0.95)',
            borderColor: '#44c1c4',
            borderWidth: 1,
            titleColor: '#44c1c4',
            bodyColor: '#fff'
          }
        },
        scales: {
          x: { ticks: { color: '#b6c0d6' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#b6c0d6' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  };

  const initScenarioChart = () => {
    const canvas = document.getElementById('chart-scenario');
    if (!canvas || chartInstances.scenario) return;

    chartInstances.scenario = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['BULL (25%)', 'BASE (35%)', 'BEAR (25%)', 'FAIL (15%)'],
        datasets: [{
          label: '회수 배수 MOIC (x)',
          data: [18.0, 16.0, 3.6, 0.3],
          backgroundColor: [
            'rgba(68,193,196,0.85)',
            '#44c1c4',
            'rgba(124,92,255,0.7)',
            'rgba(255,107,107,0.75)'
          ],
          borderColor: ['#6ee7ea', '#6ee7ea', '#9d86ff', '#ff8a8a'],
          borderWidth: 1.5,
          borderRadius: 8,
          barPercentage: 0.62
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1600, easing: 'easeOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(10,16,36,0.95)',
            borderColor: '#44c1c4',
            borderWidth: 1,
            padding: 14,
            titleColor: '#44c1c4',
            bodyColor: '#fff',
            callbacks: {
              afterLabel: (ctx) => {
                const irr = ['IRR 약 78%', 'IRR 약 74%', 'IRR 약 29%', 'IRR (-)'];
                return irr[ctx.dataIndex];
              }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: '#b6c0d6', font: { family: 'Pretendard', size: 13, weight: '600' } },
            grid: { display: false }
          },
          y: {
            ticks: { color: '#b6c0d6', font: { family: 'Inter', size: 12 }, callback: (v) => v + 'x' },
            grid: { color: 'rgba(255,255,255,0.05)' },
            beginAtZero: true
          }
        }
      }
    });

    // 확률가중 기대값 기준선 (11.0x) 표기는 슬라이드 텍스트로 보강
  };

  /* ---------- Slide triggers map ---------- */
  const triggers = {
    'chart-equity': initEquityChart,
    'chart-market': initMarketChart,
    'chart-tam': initTAMChart,
    'chart-financial': initFinancialChart,
    'chart-scenario': initScenarioChart
  };

  /* =========================================================
     Modal
     ========================================================= */
  const modalOverlay = document.querySelector('.modal-overlay');
  const modalTriggers = document.querySelectorAll('[data-modal-open]');
  const modalCloseBtns = document.querySelectorAll('[data-modal-close]');

  const openModal = (id) => {
    if (!modalOverlay) return;
    const modals = modalOverlay.querySelectorAll('.modal');
    modals.forEach(m => m.style.display = 'none');
    const target = modalOverlay.querySelector(`.modal[data-modal-id="${id}"]`);
    if (target) target.style.display = 'block';
    modalOverlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  modalTriggers.forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-modal-open');
      openModal(id);
    });
  });
  modalCloseBtns.forEach(btn => btn.addEventListener('click', closeModal));
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  /* =========================================================
     Number Counter (KPI 카드 숫자 카운트업)
     ========================================================= */
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const duration = 1500;
        const start = performance.now();

        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const value = target * eased;
          el.textContent = value.toFixed(decimals);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      }
    });
  }, { root: deck, threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  /* =========================================================
     Initial active slide based on hash
     ========================================================= */
  if (window.location.hash) {
    const t = document.querySelector(window.location.hash);
    if (t && deck) {
      setTimeout(() => {
        deck.scrollTo({ top: t.offsetTop, behavior: 'auto' });
      }, 100);
    }
  }

  /* =========================================================
     PPT Ver2 인터랙티브 마우스 네온 팔로워 (Lerp 물리 연산)
     ========================================================= */
  const glow = document.getElementById('cursor-glow');
  const mousePos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const currentPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  window.addEventListener('mousemove', (e) => {
    mousePos.x = e.clientX;
    mousePos.y = e.clientY;
  });

  const updateGlow = () => {
    if (glow) {
      // Lerp 연산으로 아주 부드럽고 유기적인 감속 이동 효과 연출
      currentPos.x += (mousePos.x - currentPos.x) * 0.08;
      currentPos.y += (mousePos.y - currentPos.y) * 0.08;
      glow.style.transform = `translate3d(${currentPos.x}px, ${currentPos.y}px, 0) translate(-50%, -50%)`;
    }
    requestAnimationFrame(updateGlow);
  };
  requestAnimationFrame(updateGlow);

})();

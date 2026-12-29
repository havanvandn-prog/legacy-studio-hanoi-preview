/**
 * Legacy Studio Hanoi — Portable Vanilla JS Interaction & CRO Engine
 * Zero external dependencies. Zero right-click/copy locking.
 *
 * Modules:
 * 1. Sticky Header & Desktop Dropdown Accessibility
 * 2. Mobile Off-Canvas Drawer & Submenu Accordion
 * 3. Portfolio Style Filter Bar ([data-style-filter-bar])
 * 4. Client Feedback Carousel ([data-feedback-carousel])
 * 5. Reusable FAQ / Accordion ([data-ls-accordion])
 * 6. Reusable Quick Booking Modal ([data-ls-modal])
 * 7. Fullscreen Image Lightbox ([data-ls-lightbox])
 * 8. One-Click Copy Address ([data-copy-text])
 * 9. Instant CRO 3-Field Lead Form ([data-ls-lead-form])
 * 10. Auto-hide Mobile Sticky Bar when typing in form inputs
 */
(function (window, document) {
  'use strict';

  var boundNodes = typeof WeakSet !== 'undefined' ? new WeakSet() : null;

  function markBound(el) {
    if (!el) return false;
    if (boundNodes) {
      if (boundNodes.has(el)) return false;
      boundNodes.add(el);
      return true;
    }
    if (el.getAttribute('data-ls-bound') === '1') return false;
    el.setAttribute('data-ls-bound', '1');
    return true;
  }

  /* 1. Sticky Header & Dropdown aria-expanded */
  function initHeader(root) {
    var header = root.querySelector('[data-header]');
    if (!header || !markBound(header)) return;

    var onScroll = function () {
      header.classList.toggle('is-sticky', window.scrollY > 24);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    header.querySelectorAll('.ls-nav-item--dropdown').forEach(function (item) {
      var toggle = item.querySelector('.dropdown-toggle');
      if (!toggle) return;

      item.addEventListener('mouseenter', function () {
        toggle.setAttribute('aria-expanded', 'true');
      });
      item.addEventListener('mouseleave', function () {
        toggle.setAttribute('aria-expanded', 'false');
      });
      item.addEventListener('focusin', function () {
        toggle.setAttribute('aria-expanded', 'true');
      });
      item.addEventListener('focusout', function (e) {
        if (!item.contains(e.relatedTarget)) {
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  /* 2. Mobile Off-Canvas Drawer */
  function initMobileDrawer(root) {
    var drawer = root.getElementById
      ? root.getElementById('mobile-main-menu-container')
      : root.querySelector('#mobile-main-menu-container');
    if (!drawer || !markBound(drawer)) return;

    var openBtn = document.querySelector('[data-mobile-menu-open]');
    var closeBtn = drawer.querySelector('[data-mobile-menu-close]');
    var overlay = document.querySelector('[data-mobile-menu-overlay]');
    var stickyBar = document.querySelector('[data-mobile-cro-bar]');

    var setDrawerState = function (open) {
      drawer.classList.toggle('is-open', open);
      if (overlay) {
        overlay.classList.toggle('is-open', open);
        overlay.setAttribute('aria-hidden', String(!open));
      }
      drawer.setAttribute('aria-hidden', String(!open));
      if (openBtn) {
        openBtn.setAttribute('aria-expanded', String(open));
      }
      document.body.style.overflow = open ? 'hidden' : '';
      if (stickyBar) {
        var anyModalOpen = Boolean(document.querySelector('.ls-modal.is-open, .ls-lightbox.is-open'));
        stickyBar.classList.toggle('is-hidden', open || anyModalOpen);
      }

      if (open && closeBtn) {
        closeBtn.focus();
      } else if (!open && openBtn) {
        openBtn.focus();
      }
    };

    if (openBtn) openBtn.addEventListener('click', function () { setDrawerState(true); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setDrawerState(false); });
    if (overlay) overlay.addEventListener('click', function () { setDrawerState(false); });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawerState(false);
      }
    });

    drawer.querySelectorAll('[data-ls-modal-open]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        setDrawerState(false);
      });
    });

    drawer.querySelectorAll('[data-accordion-trigger]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.ls-mobile-item');
        var submenu = item ? item.querySelector('.ls-mobile-submenu') : null;
        if (!submenu) return;

        var isHidden = submenu.hasAttribute('hidden');
        if (isHidden) {
          submenu.removeAttribute('hidden');
          btn.textContent = '\u2212';
          btn.setAttribute('aria-expanded', 'true');
        } else {
          submenu.setAttribute('hidden', '');
          btn.textContent = '+';
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  /* 3. Portfolio Style Filter Bar */
  function initStyleFilters(root) {
    root.querySelectorAll('[data-style-filter-bar]').forEach(function (bar) {
      if (!markBound(bar)) return;

      var section = bar.closest('section') || document;
      var grid = section.querySelector('[data-style-grid]');
      if (!grid) return;

      var buttons = Array.prototype.slice.call(bar.querySelectorAll('[data-style-filter]'));
      var cards = Array.prototype.slice.call(grid.querySelectorAll('[data-style-group]'));

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var filter = btn.getAttribute('data-style-filter') || 'all';
          buttons.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', String(active));
          });
          cards.forEach(function (card) {
            var group = card.getAttribute('data-style-group');
            if (filter === 'all' || group === filter) {
              card.removeAttribute('hidden');
            } else {
              card.setAttribute('hidden', '');
            }
          });
        });
      });
    });
  }

  /* 4. Client Feedback Carousel */
  function initFeedbackCarousel(root) {
    root.querySelectorAll('[data-feedback-carousel]').forEach(function (carousel) {
      if (!markBound(carousel)) return;

      var slides = Array.prototype.slice.call(carousel.querySelectorAll('[data-feedback-slide]'));
      var thumbs = Array.prototype.slice.call(carousel.querySelectorAll('[data-feedback-thumb]'));
      var prevBtn = carousel.querySelector('[data-feedback-prev]');
      var nextBtn = carousel.querySelector('[data-feedback-next]');
      if (slides.length <= 1) return;

      var current = 0;

      var show = function (idx) {
        current = (idx + slides.length) % slides.length;
        slides.forEach(function (slide, i) {
          slide.classList.toggle('is-active', i === current);
        });
        thumbs.forEach(function (thumb, i) {
          var active = i === current;
          thumb.classList.toggle('is-active', active);
          thumb.setAttribute('aria-selected', String(active));
        });
      };

      if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); });
      thumbs.forEach(function (thumb, idx) {
        thumb.addEventListener('click', function () { show(idx); });
      });
    });
  }

  /* 5. Reusable FAQ / Accordion */
  function initAccordions(root) {
    root.querySelectorAll('[data-ls-accordion]').forEach(function (accordion) {
      if (!markBound(accordion)) return;

      var singleMode = accordion.getAttribute('data-accordion-single') !== 'false';
      var items = Array.prototype.slice.call(accordion.querySelectorAll('.ls-accordion-item'));

      items.forEach(function (item) {
        var trigger = item.querySelector('[data-ls-accordion-trigger]');
        if (!trigger) return;

        trigger.addEventListener('click', function () {
          var willOpen = !item.classList.contains('is-open');
          if (singleMode && willOpen) {
            items.forEach(function (other) {
              if (other !== item) {
                other.classList.remove('is-open');
                var otherTrigger = other.querySelector('[data-ls-accordion-trigger]');
                if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
              }
            });
          }
          item.classList.toggle('is-open', willOpen);
          trigger.setAttribute('aria-expanded', String(willOpen));
        });
      });
    });
  }

  /* 6. Reusable Quick Booking Modal */
  function initModals(root) {
    var activeModal = null;
    var lastFocused = null;
    var stickyBar = document.querySelector('[data-mobile-cro-bar]');

    var openModal = function (modal) {
      if (!modal) return;
      lastFocused = document.activeElement;
      activeModal = modal;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (stickyBar) stickyBar.classList.add('is-hidden');

      var focusTarget = modal.querySelector('input, button, [tabindex="0"]');
      if (focusTarget) {
        window.setTimeout(function () { focusTarget.focus(); }, 50);
      }
    };

    var closeModal = function (modal) {
      var target = modal || activeModal;
      if (!target) return;
      target.classList.remove('is-open');
      target.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (stickyBar) stickyBar.classList.remove('is-hidden');
      activeModal = null;

      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    root.querySelectorAll('[data-ls-modal-open]').forEach(function (trigger) {
      if (!markBound(trigger)) return;
      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        var modalId = trigger.getAttribute('data-ls-modal-open');
        var modal = document.getElementById(modalId);
        if (modal) openModal(modal);
      });
    });

    root.querySelectorAll('[data-ls-modal]').forEach(function (modal) {
      if (!markBound(modal)) return;
      modal.querySelectorAll('[data-ls-modal-close]').forEach(function (closeEl) {
        closeEl.addEventListener('click', function () { closeModal(modal); });
      });
    });

    if (!document.documentElement.getAttribute('data-ls-modal-esc')) {
      document.documentElement.setAttribute('data-ls-modal-esc', '1');
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && activeModal) closeModal(activeModal);
      });
    }
  }

  /* 7. Fullscreen Image Lightbox */
  function initLightbox(root) {
    var lb = document.querySelector('[data-ls-lightbox]');
    if (!lb || !markBound(lb)) return;

    var imgEl = lb.querySelector('[data-ls-lightbox-img]');
    var capEl = lb.querySelector('[data-ls-lightbox-caption]');
    var counterEl = lb.querySelector('[data-ls-lightbox-counter]');
    var prevBtn = lb.querySelector('[data-ls-lightbox-prev]');
    var nextBtn = lb.querySelector('[data-ls-lightbox-next]');
    var closeBtn = lb.querySelector('[data-ls-lightbox-close]');
    var stickyBar = document.querySelector('[data-mobile-cro-bar]');

    var items = [];
    var index = 0;
    var lastFocused = null;
    var touchStartX = 0;

    var render = function () {
      var item = items[index];
      if (!item || !imgEl) return;
      imgEl.src = item.src;
      imgEl.alt = item.alt || '';
      if (capEl) capEl.textContent = item.alt || '';
      if (counterEl) counterEl.textContent = (index + 1) + ' / ' + items.length;
      var multi = items.length > 1;
      if (prevBtn) prevBtn.hidden = !multi;
      if (nextBtn) nextBtn.hidden = !multi;
    };

    var open = function (list, startIdx) {
      if (!list || !list.length) return;
      items = list;
      index = Math.max(0, Math.min(startIdx || 0, items.length - 1));
      lastFocused = document.activeElement;
      render();
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (stickyBar) stickyBar.classList.add('is-hidden');
      if (closeBtn) closeBtn.focus();
    };

    var close = function () {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (stickyBar) stickyBar.classList.remove('is-hidden');
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    };

    var step = function (delta) {
      if (items.length <= 1) return;
      index = (index + delta + items.length) % items.length;
      render();
    };

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

    lb.addEventListener('click', function (e) {
      if (e.target === lb) close();
    });

    lb.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lb.addEventListener('touchend', function (e) {
      var diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 45) step(diff < 0 ? 1 : -1);
    }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });

    // Delegate triggers: JSON array ([data-ls-lightbox-items]) or grouped elements ([data-ls-lightbox-group])
    root.addEventListener('click', function (e) {
      var jsonBtn = e.target.closest('[data-ls-lightbox-items]');
      if (jsonBtn) {
        e.preventDefault();
        try {
          var parsed = JSON.parse(jsonBtn.getAttribute('data-ls-lightbox-items') || '[]');
          open(parsed, 0);
        } catch (err) {
          // Ignore malformed JSON
        }
        return;
      }

      var groupBtn = e.target.closest('[data-ls-lightbox-src]');
      if (groupBtn) {
        e.preventDefault();
        var groupName = groupBtn.getAttribute('data-ls-lightbox-group');
        var src = groupBtn.getAttribute('data-ls-lightbox-src');
        var alt = groupBtn.getAttribute('data-ls-lightbox-alt') || '';
        if (groupName) {
          var nodes = Array.prototype.slice.call(
            document.querySelectorAll('[data-ls-lightbox-group="' + groupName + '"][data-ls-lightbox-src]')
          );
          var groupList = nodes.map(function (node) {
            return {
              src: node.getAttribute('data-ls-lightbox-src'),
              alt: node.getAttribute('data-ls-lightbox-alt') || '',
            };
          });
          var startIndex = Math.max(0, nodes.indexOf(groupBtn));
          open(groupList, startIndex);
        } else if (src) {
          open([{ src: src, alt: alt }], 0);
        }
      }
    });
  }

  /* 8. One-Click Copy Address */
  function initCopyButtons(root) {
    root.querySelectorAll('[data-copy-text]').forEach(function (btn) {
      if (!markBound(btn)) return;
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy-text') || '';
        var defaultLabel = btn.getAttribute('data-copy-default') || 'Copy Address';
        var doneLabel = btn.getAttribute('data-copy-done') || 'Copied!';
        if (!text) return;

        var done = function () {
          btn.textContent = doneLabel;
          window.setTimeout(function () {
            btn.textContent = defaultLabel;
          }, 2400);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta);
          done();
        }
      });
    });
  }

  /* 9. Instant CRO 3-Field Lead Form */
  function initLeadForms(root) {
    root.querySelectorAll('[data-ls-lead-form]').forEach(function (form) {
      if (!markBound(form)) return;

      var wrapper = form.closest('[data-ls-lead-wrap]') || form.parentElement;
      var resetBtn = wrapper ? wrapper.querySelector('[data-ls-lead-reset]') : null;
      var waLink = wrapper ? wrapper.querySelector('[data-ls-wa-fallback]') : null;

      var setError = function (input, msg) {
        var field = input.closest('.ls-form-field');
        var errEl = field ? field.querySelector('.ls-form-error') : null;
        input.classList.toggle('is-invalid', Boolean(msg));
        if (errEl) errEl.textContent = msg || '';
      };

      form.querySelectorAll('input, textarea').forEach(function (input) {
        input.addEventListener('input', function () { setError(input, ''); });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        var nameInput = form.querySelector('[name="name"]');
        var phoneInput = form.querySelector('[name="phone"]');
        var ideaInput = form.querySelector('[name="idea"]');

        var nameVal = nameInput ? nameInput.value.trim() : '';
        var phoneVal = phoneInput ? phoneInput.value.trim() : '';
        var ideaVal = ideaInput ? ideaInput.value.trim() : '';

        var valid = true;

        if (nameInput && nameVal.length < 2) {
          setError(nameInput, 'Please enter your name.');
          valid = false;
        }

        var digits = phoneVal.replace(/[^0-9]/g, '');
        if (phoneInput && (digits.length < 8 || digits.length > 15)) {
          setError(phoneInput, 'Please enter a valid WhatsApp / phone number.');
          valid = false;
        }

        if (ideaInput && ideaInput.hasAttribute('required') && ideaVal.length < 3) {
          setError(ideaInput, 'Please share a short note about your tattoo idea.');
          valid = false;
        }

        if (!valid) {
          var firstInvalid = form.querySelector('.is-invalid');
          if (firstInvalid) firstInvalid.focus();
          return;
        }

        if (waLink) {
          var baseWa = waLink.getAttribute('data-wa-base') || 'https://wa.me/84942698989';
          var waText =
            'Hi Legacy Studio Hanoi! My name is ' +
            nameVal +
            ' (' +
            phoneVal +
            '). Tattoo idea: ' +
            ideaVal;
          waLink.setAttribute('href', baseWa + '?text=' + encodeURIComponent(waText));
        }

        var submitBtn = form.querySelector('button[type="submit"]');
        var originalBtnText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending...';
        }

        var payload = {
          name: nameVal,
          phone: phoneVal,
          idea: ideaVal,
          page: window.location.pathname,
          source: form.getAttribute('data-lead-source') || 'quick_booking_modal',
          timestamp: new Date().toISOString(),
        };

        var onSuccess = function () {
          try {
            window.dispatchEvent(new CustomEvent('ls:lead_submit', { detail: payload }));
          } catch (err) {}
          if (wrapper) wrapper.classList.add('is-submitted');
        };

        var restoreButton = function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        };

        if (typeof window.fetch === 'function') {
          window
            .fetch('/api/lead', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            })
            .then(function (res) {
              return res.json().then(function (data) {
                return { status: res.status, data: data };
              });
            })
            .then(function (result) {
              restoreButton();
              if (result.status >= 400 && result.data && result.data.error) {
                if (result.data.field === 'phone' && phoneInput) {
                  setError(phoneInput, result.data.error);
                  phoneInput.focus();
                  return;
                }
                if (result.data.field === 'name' && nameInput) {
                  setError(nameInput, result.data.error);
                  nameInput.focus();
                  return;
                }
              }
              onSuccess();
            })
            .catch(function () {
              restoreButton();
              onSuccess();
            });
        } else {
          restoreButton();
          onSuccess();
        }
      });

      if (resetBtn && wrapper) {
        resetBtn.addEventListener('click', function () {
          form.reset();
          wrapper.classList.remove('is-submitted');
          var firstInput = form.querySelector('input');
          if (firstInput) firstInput.focus();
        });
      }
    });
  }

  /* 10. Auto-hide Mobile Sticky Bar when typing in form inputs */
  function initStickyBarGuard() {
    var stickyBar = document.querySelector('[data-mobile-cro-bar]');
    if (!stickyBar || !markBound(stickyBar)) return;

    document.addEventListener('focusin', function (e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
        stickyBar.classList.add('is-hidden');
      }
    });

    document.addEventListener('focusout', function (e) {
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) {
        window.setTimeout(function () {
          var active = document.activeElement;
          if (!active || !/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) {
            stickyBar.classList.remove('is-hidden');
          }
        }, 120);
      }
    });
  }

  function init(root) {
    var scope = root || document;
    initHeader(scope);
    initMobileDrawer(scope);
    initStyleFilters(scope);
    initFeedbackCarousel(scope);
    initAccordions(scope);
    initModals(scope);
    initLightbox(scope);
    initCopyButtons(scope);
    initLeadForms(scope);
    initStickyBarGuard();
  }

  window.LegacyStudioUI = { init: init };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(document); });
  } else {
    init(document);
  }
})(window, document);

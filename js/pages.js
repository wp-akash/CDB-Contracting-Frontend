/* Shared behaviour for every page */
(function () {
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var $ = function (s, r) {
    return (r || document).querySelector(s);
  };
  var $$ = function (s, r) {
    return [].slice.call((r || document).querySelectorAll(s));
  };

  /* ---------- Local preview ----------
     The live site uses /about. Opened from the folder or a local server, only
     about.html exists, so links get their .html ending back. */
  if (
    location.protocol === "file:" ||
    /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\..*|10\..*)$/.test(location.hostname) ||
    /\.html$/.test(location.pathname)
  ) {
    $$("a[href]").forEach(function (a) {
      var parts = a.getAttribute("href").match(/^([^?#:]*)([?#].*)?$/);
      if (!parts || !parts[1]) return; // other sites, tel:, mailto:, #section
      var path = parts[1];
      if (/\/$/.test(path)) path += "index.html";
      else if (!/\.\w+$/.test(path)) path += ".html";
      a.setAttribute("href", path + (parts[2] || ""));
    });
  }

  /* ---------- Header: see-through at the top of Home, white everywhere else, always in view ---------- */
  var header = $(".site-header");
  var solidHeader = header.classList.contains("is-solid");
  var menuBtn = $("#menu");
  var offcanvas = $("#offcanvas");
  var overlay = $(".offcanvas-overlay");
  function isMenuOpen() {
    return offcanvas.classList.contains("is-open");
  }
  function onScroll() {
    var y = window.scrollY;
    var open = isMenuOpen();
    header.classList.toggle("is-scrolled", solidHeader || y > 60 || open);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Back to top button: shows after one screen of scrolling ---------- */
  var toTop = $(".to-top");
  if (toTop) {
    var showToTop = function () {
      toTop.classList.toggle("is-visible", window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener("scroll", showToTop, { passive: true });
    window.addEventListener("resize", showToTop);
    showToTop();
    toTop.addEventListener("click", function (event) {
      window.scrollTo(0, 0); /* smooth, unless the visitor asked for less motion */
      /* pressed with the keyboard: the button is about to hide, so carry on from the logo */
      if (event.detail === 0) $(".site-header a").focus({ preventScroll: true });
    });
  }

  /* ---------- Mobile off-canvas menu ---------- */
  var overlayTimer;
  function setMenu(open) {
    clearTimeout(overlayTimer);
    if (open) {
      overlay.hidden = false;
      void overlay.offsetWidth; // let the fade-in transition run
    } else {
      overlayTimer = setTimeout(function () {
        overlay.hidden = true;
      }, 400);
    }
    overlay.classList.toggle("is-open", open);
    offcanvas.classList.toggle("is-open", open);
    offcanvas.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) $(".offcanvas-close", offcanvas).focus();
    onScroll();
  }
  menuBtn.addEventListener("click", function () {
    setMenu(!isMenuOpen());
  });
  $$("[data-offcanvas-close]").forEach(function (el) {
    el.addEventListener("click", function () {
      setMenu(false);
      menuBtn.focus();
    });
  });
  offcanvas.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isMenuOpen()) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  window.addEventListener("resize", function () {
    if (isMenuOpen() && window.innerWidth > 940) setMenu(false);
  });

  /* ---------- Services and Projects lists in the menu ---------- */
  var navGroups = $$(".nav-group");
  var openGroup = function (group, open) {
    group.classList.toggle("is-open", open);
    $(".nav-toggle", group).setAttribute("aria-expanded", String(open));
  };
  navGroups.forEach(function (group) {
    var inPhoneMenu = offcanvas.contains(group);
    $(".nav-toggle", group).addEventListener("click", function () {
      var open = !group.classList.contains("is-open");
      navGroups.forEach(function (other) {
        openGroup(other, other === group && open);
      });
    });
    if (inPhoneMenu) return;
    $(".nav-sub", group).addEventListener("click", function (e) {
      if (!e.target.closest("a")) return;
      openGroup(group, false);
      group.classList.add("is-shut"); /* a link on the same page: don't leave the list over it */
    });
    group.addEventListener("mouseleave", function () {
      group.classList.remove("is-shut");
      openGroup(group, false);
    });
    group.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !group.contains(e.relatedTarget)) openGroup(group, false);
    });
    group.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (group.classList.contains("is-open")) $(".nav-toggle", group).focus();
      openGroup(group, false);
    });
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest(".nav-group")) return;
    navGroups.forEach(function (group) {
      if (!offcanvas.contains(group)) openGroup(group, false);
    });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ---------- Home: steps light up in order ---------- */
  var stepList = $(".steps");
  if (stepList && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(
      function (entries) {
        if (!entries[0].isIntersecting) return;
        so.disconnect();
        $$("li", stepList).forEach(function (li, i) {
          setTimeout(
            function () {
              li.classList.add("is-on");
            },
            reducedMotion.matches ? 0 : 300 + i * 350,
          );
        });
      },
      { threshold: 0.3 },
    );
    so.observe(stepList);
  }

  /* ---------- About: background moves slowly behind the numbers ---------- */
  var exp = $(".experience");
  if (exp && !reducedMotion.matches) {
    window.addEventListener(
      "scroll",
      function () {
        var r = exp.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var p =
          (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        $(".experience-bg").style.transform =
          "translate3d(0," + (p * -60).toFixed(1) + "px,0)";
      },
      { passive: true },
    );
  }

  /* ---------- Links straight to one question ---------- */
  var openLinked = function () {
    var target = document.getElementById(location.hash.slice(1));
    if (target && target.classList.contains("qa")) {
      target.open = true;
      target.scrollIntoView();
    }
  };
  window.addEventListener("hashchange", openLinked);
  openLinked();

  /* ---------- Home: the original enquiry form ---------- */
  var homeForm = $("#enquiry");
  if (homeForm && homeForm.elements.subject) {
    (function (form) {
      var status = $(".form-status", form);
      var submitBtn = $("button[type=submit]", form);
      form.elements.started.value = String(Date.now());
      function setStatus(text, type) {
        status.textContent = text;
        status.classList.toggle("is-success", type === "success");
        status.classList.toggle("is-error", type === "error");
      }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var invalid = $$(".form-grid input, .form-grid textarea", form).filter(
          function (el) {
            return !el.checkValidity() || !el.value.trim();
          },
        );
        if (invalid.length) {
          setStatus(
            "Please complete every field and use a valid email address.",
            "error",
          );
          invalid[0].focus();
          return;
        }
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending…";
        setStatus("Sending your enquiry…");
        fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        })
          .then(function (res) {
            return res.json().then(function (data) {
              if (!res.ok || !data.ok) {
                var serverErr = new Error(data.message);
                serverErr.fromServer = true;
                throw serverErr;
              }
              return data;
            });
          })
          .then(function (data) {
            setStatus(data.message, "success");
            form.reset();
            form.elements.started.value = String(Date.now());
          })
          .catch(function (err) {
            setStatus(
              err && err.fromServer && err.message
                ? err.message
                : "Sorry, your enquiry could not be sent. Please email info@cdbcontracting.ae directly.",
              "error",
            );
          })
          .then(function () {
            submitBtn.disabled = false;
            submitBtn.textContent = "Send message";
          });
      });
    })(homeForm);
  }

  /* ---------- Contact page form ---------- */
  var form = $("#enquiry");
  if (form && form.elements.service) {
    var MAX_FILES = 5;
    var MAX_BYTES = 10 * 1024 * 1024;
    var FILE_TYPES = /\.(pdf|jpe?g|png|webp|heic|dwg|dxf)$/i;
    var FAILED =
      "Your message was not sent. Please try again, or WhatsApp us on +971 58 996 9219.";
    var fields = $$("input[id], select[id], textarea[id]", form);
    var status = $(".form-status", form);
    var submitBtn = $("button[type=submit]", form);
    var submitLabel = submitBtn.textContent;

    form.elements.started.value = String(Date.now());

    // /contact?service=interlock-paving opens the form with that service selected.
    var wanted = new URLSearchParams(location.search).get("service");
    $$("option[data-service]", form).forEach(function (option) {
      if (option.dataset.service === wanted) option.selected = true;
    });

    var setStatus = function (text, isError) {
      status.textContent = text;
      status.classList.toggle("is-error", Boolean(isError));
    };
    var fileError = function (files) {
      var total = files.reduce(function (sum, f) {
        return sum + f.size;
      }, 0);
      if (files.length > MAX_FILES) return "Choose up to 5 files.";
      if (
        !files.every(function (f) {
          return FILE_TYPES.test(f.name);
        })
      )
        return "Use PDF, JPG, PNG, WebP, HEIC, DWG or DXF files.";
      if (total > MAX_BYTES)
        return "These files are over 10 MB in total. Send fewer here, or WhatsApp them to us.";
      return "";
    };
    var errorFor = function (el) {
      if (el.type === "file") return fileError([].slice.call(el.files));
      if (el.required && !el.value.trim()) return el.dataset.required;
      if (!el.checkValidity())
        return "Enter a valid email address, like name@example.com.";
      return "";
    };
    var check = function (el) {
      var box = $("#" + el.id + "-error");
      if (!box) return true;
      var text = errorFor(el);
      box.textContent = text;
      el.setAttribute("aria-invalid", String(Boolean(text)));
      return !text;
    };

    fields.forEach(function (el) {
      el.addEventListener(el.type === "file" ? "change" : "input", function () {
        if (el.type === "file" || el.getAttribute("aria-invalid") === "true")
          check(el);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var invalid = fields.filter(function (el) {
        return !check(el);
      });
      if (invalid.length) {
        setStatus("Please check the highlighted fields.", true);
        // focus the first one in page order
        invalid
          .sort(function (a, b) {
            return a.compareDocumentPosition(b) & 4 ? -1 : 1;
          })[0]
          .focus();
        return;
      }
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending…";
      setStatus("");
      fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (res.ok && data.ok) return;
            var err = new Error(data.message);
            err.fromServer = true;
            throw err;
          });
        })
        .then(function () {
          form.hidden = true;
          var sent = $(".sent");
          sent.hidden = false;
          sent.focus();
        })
        .catch(function (err) {
          setStatus(err.fromServer && err.message ? err.message : FAILED, true);
        })
        .then(function () {
          submitBtn.disabled = false;
          submitBtn.textContent = submitLabel;
        });
    });
  }

  /* ---------- One project: the cover shrinks to the middle, the picture columns drift ---------- */
  var scene = $(".nv-scene");
  if (scene) {
    var columns = $$(".nv-gallery > div");
    var speeds = [0.1, -0.06, 0.05, -0.1];
    /* reverse: starts small with the text beside it, then grows to fill the screen */
    var reverse = scene.classList.contains("is-reverse");
    var wide = window.matchMedia(
      "(min-width: 941px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)",
    );
    var moveScene = function () {
      if (!wide.matches) return;
      var room = scene.offsetHeight - window.innerHeight;
      var done = -scene.getBoundingClientRect().top / room;
      /* the photo has arrived at 80%, then rests */
      done = Math.min(1, Math.max(0, done / 0.8));
      if (reverse) done = 1 - done;
      scene.style.setProperty("--p", done.toFixed(4));
      scene.classList.toggle("is-open", done > 0.9);
      if (!columns.length) return;
      var box = columns[0].parentNode.getBoundingClientRect();
      var away = box.top + box.height / 2 - window.innerHeight / 2;
      if (Math.abs(away) > box.height / 2 + window.innerHeight) return;
      columns.forEach(function (c, i) {
        c.style.transform = "translateY(" + (away * speeds[i]).toFixed(1) + "px)";
      });
    };
    var setScene = function () {
      scene.classList.toggle("is-live", wide.matches);
      if (!wide.matches) {
        columns.forEach(function (c) {
          c.style.transform = "";
        });
      }
      moveScene();
    };
    /* reached with the keyboard before scrolling: bring the text into view */
    $(".nv-text", scene).addEventListener("focusin", function () {
      if (scene.classList.contains("is-live") && !scene.classList.contains("is-open")) {
        window.scrollTo(
          0,
          reverse ? scene.offsetTop : scene.offsetTop + scene.offsetHeight - window.innerHeight,
        );
      }
    });
    wide.addEventListener("change", setScene);
    window.addEventListener("scroll", moveScene, { passive: true });
    window.addEventListener("resize", moveScene);
    setScene();
  }

  /* ---------- Projects: filters, and links such as /projects#commercial ---------- */
  var gallery = $("#portfolio-gallery");
  var filterForm = $(".pl-filters");
  if (filterForm) {
    var projectCards = $$(".pl-card");
    var chips = $$(".pl-chips button");
    var sector = "all";
    var showProjects = function () {
      var work = $("#pl-service").value;
      var range = $("#pl-size").value.split("-");
      var shown = 0;
      projectCards.forEach(function (card) {
        var size = Number(card.dataset.size);
        var fits =
          (sector === "all" || card.dataset.sector === sector) &&
          (!work || card.dataset.services.split(" ").indexOf(work) > -1) &&
          (!range[1] || (size >= Number(range[0]) && size <= Number(range[1])));
        card.hidden = !fits;
        if (fits) shown++;
      });
      chips.forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.filter === sector));
      });
      $(".pl-none").hidden = shown > 0;
      $(".project-count").textContent =
        shown + (shown === 1 ? " project" : " projects") + " shown";
    };
    var pickSector = function (id) {
      sector = id;
      showProjects();
      history.replaceState(null, "", id === "all" ? location.pathname : "#" + id);
    };
    chips.forEach(function (b) {
      b.addEventListener("click", function () {
        pickSector(b.dataset.filter);
      });
    });
    filterForm.addEventListener("change", showProjects);
    filterForm.addEventListener("submit", function (e) {
      e.preventDefault();
    });
    filterForm.addEventListener("reset", function () {
      /* the fields are cleared just after this event */
      setTimeout(function () {
        pickSector("all");
      });
    });
    var openHash = function () {
      var id = location.hash.slice(1);
      sector = chips.some(function (b) {
        return b.dataset.filter === id;
      })
        ? id
        : "all";
      showProjects();
    };
    window.addEventListener("hashchange", function () {
      /* picked in the menu while already on this page: show that whole type, from the top */
      $("#pl-service").value = $("#pl-size").value = "";
      openHash();
      window.scrollTo(0, 0);
    });
    openHash();
  }

  /* ---------- Hero video: plays only when allowed, falls back to the photo ---------- */
  var hero = $(".hero");
  var video = $(".hero-video");
  var toggle = $(".video-toggle");
  var saveData = navigator.connection && navigator.connection.saveData;
  var userPaused = false;
  function setToggle(playing) {
    toggle.dataset.playing = String(playing);
    toggle.setAttribute(
      "aria-label",
      playing ? "Pause background video" : "Play background video",
    );
    $("span", toggle).textContent = playing
      ? "Pause video"
      : "Play video";
  }
  if (video && !reducedMotion.matches && !saveData) {
    video.addEventListener("playing", function () {
      hero.classList.add("has-video");
      setToggle(true);
    });
    // if no source can load, keep the photo
    var sources = $$("source", video);
    sources[sources.length - 1].addEventListener("error", function () {
      hero.classList.remove("has-video");
    });
    var p = video.play();
    if (p && p.catch)
      p.catch(function () {
        /* autoplay blocked: photo stays */
      });
    toggle.addEventListener("click", function () {
      if (video.paused) {
        userPaused = false;
        video.play();
        setToggle(true);
      } else {
        userPaused = true;
        video.pause();
        setToggle(false);
      }
    });
    // pause when the hero is off screen to save battery and data
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          var visible = entries[0].isIntersecting;
          if (!visible) video.pause();
          else if (!userPaused && hero.classList.contains("has-video"))
            video.play();
        },
        { threshold: 0.1 },
      ).observe(hero);
    }
  } else if (video) {
    video.remove();
  }

  /* ---------- Home: project carousel ---------- */
  if (gallery) {
    var projects = $$(".project-card", gallery);
    var previous = $(".portfolio-prev");
    var next = $(".portfolio-next");
    var progress = $(".portfolio-progress span");
    var positions = [0];

    var currentPage = function () {
      return positions.reduce(function (closest, position, index) {
        return Math.abs(position - gallery.scrollLeft) <
          Math.abs(positions[closest] - gallery.scrollLeft)
          ? index
          : closest;
      }, 0);
    };
    var updateControls = function () {
      var current = currentPage();
      previous.disabled = current === 0;
      next.disabled = current === positions.length - 1;
      var max = gallery.scrollWidth - gallery.clientWidth;
      var visible = gallery.clientWidth / gallery.scrollWidth;
      var pos = max > 0 ? gallery.scrollLeft / max : 1;
      progress.style.setProperty(
        "--p",
        Math.min(1, visible + (1 - visible) * pos).toFixed(3),
      );
    };
    var goToPage = function (index) {
      if (positions[index] === undefined) return;
      gallery.scrollTo({
        left: positions[index],
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
    };
    var measurePages = function () {
      var maximum = Math.max(0, gallery.scrollWidth - gallery.clientWidth);
      positions = [0];
      projects
        .forEach(function (p) {
          var position = Math.min(
            p.offsetLeft - gallery.offsetLeft,
            maximum,
          );
          if (position - positions[positions.length - 1] > 2)
            positions.push(position);
        });
      $(".portfolio-nav").style.visibility =
        positions.length < 2 ? "hidden" : "visible";
      updateControls();
    };
    previous.addEventListener("click", function () {
      goToPage(currentPage() - 1);
    });
    next.addEventListener("click", function () {
      goToPage(currentPage() + 1);
    });
    gallery.addEventListener("scroll", updateControls, { passive: true });
    window.addEventListener("resize", measurePages);
    measurePages();
  }

  /* ---------- Home: numbers count up ---------- */
  var counters = $$("[data-count]");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    var co = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          co.unobserve(e.target);
          var el = e.target,
            end = Number(el.dataset.count),
            start = performance.now();
          (function step(now) {
            var t = Math.min(1, (now - start) / 1400);
            el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3)));
            if (t < 1) requestAnimationFrame(step);
          })(start);
        });
      },
      { threshold: 0.6 },
    );
    counters.forEach(function (c) {
      c.textContent = "0";
      co.observe(c);
    });
  }

  /* ---------- About team row and project steps: drag with a mouse (touch and keys scroll it already) ---------- */
  var strip = $(".team-strip, .nv-strip");
  if (strip) {
    var badge = $(".team-drag", strip);
    var dragFrom = null;
    var checkStrip = function () {
      strip.classList.toggle("can-drag", strip.scrollWidth > strip.clientWidth + 2);
    };
    strip.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      strip.classList.add("is-hovered");
      badge.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
      if (dragFrom) strip.scrollLeft = dragFrom.left - (e.clientX - dragFrom.x);
    });
    strip.addEventListener("pointerleave", function () {
      strip.classList.remove("is-hovered");
    });
    strip.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button || !strip.classList.contains("can-drag")) return;
      dragFrom = { x: e.clientX, left: strip.scrollLeft };
      strip.setPointerCapture(e.pointerId);
      strip.classList.add("is-dragging");
    });
    ["pointerup", "pointercancel"].forEach(function (type) {
      strip.addEventListener(type, function () {
        dragFrom = null;
        strip.classList.remove("is-dragging");
      });
    });
    window.addEventListener("scroll", function () {
      strip.classList.remove("is-hovered");
    }, { passive: true });
    window.addEventListener("resize", checkStrip);
    checkStrip();
  }

  /* ---------- One guide: the photo shows which point is being read ---------- */
  var points = $$(".ar-points li");
  var now = $(".ar-now");
  if (points.length && now) {
    var nowIndex = -1;
    var followPoints = function () {
      var line = window.innerHeight * 0.55;
      var index = 0;
      points.forEach(function (li, i) {
        if (li.getBoundingClientRect().top < line) index = i;
      });
      if (index === nowIndex) return;
      nowIndex = index;
      points.forEach(function (li, i) {
        li.classList.toggle("is-now", i === index);
      });
      $("b", now).textContent = index + 1 + " / " + points.length;
      $("span", now).textContent = $("h3", points[index]).textContent;
      now.style.setProperty("--done", (index + 1) / points.length);
    };
    now.hidden = false;
    window.addEventListener("scroll", followPoints, { passive: true });
    window.addEventListener("resize", followPoints);
    followPoints();
  }
})();

(function(){
  "use strict";

  var root = document.body;
  var THEME_KEY = "rt-portfolio-theme";

  /* ---------- THEME ---------- */
  function applyTheme(theme){
    root.setAttribute("data-theme", theme);
    var label = document.getElementById("themeLabel");
    var toggle = document.getElementById("themeToggle");
    if(label) label.textContent = theme;
    if(toggle) toggle.setAttribute("aria-pressed", theme === "light");
    try{ localStorage.setItem(THEME_KEY, theme); }catch(e){}
  }

  function initTheme(){
    var saved = null;
    try{ saved = localStorage.getItem(THEME_KEY); }catch(e){}
    if(saved === "light" || saved === "dark"){
      applyTheme(saved);
    } else {
      var prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
      applyTheme(prefersLight ? "light" : "dark");
    }
  }

  var themeToggle = document.getElementById("themeToggle");
  if(themeToggle){
    themeToggle.addEventListener("click", function(){
      var current = root.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* ---------- MOBILE NAV ---------- */
  var burger = document.getElementById("navBurger");
  var navLinks = document.getElementById("navLinks");
  if(burger && navLinks){
    burger.addEventListener("click", function(){
      var isOpen = navLinks.classList.toggle("open");
      burger.setAttribute("aria-expanded", isOpen);
    });
    navLinks.querySelectorAll("a").forEach(function(link){
      link.addEventListener("click", function(){
        navLinks.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- SCROLL REVEAL ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry, i){
        if(entry.isIntersecting){
          setTimeout(function(){
            entry.target.classList.add("is-visible");
          }, (i % 4) * 80);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add("is-visible"); });
  }

  /* ---------- STAT COUNTERS ---------- */
  var statNums = document.querySelectorAll(".stat-num");
  var countersStarted = false;
  function animateCounters(){
    if(countersStarted) return;
    countersStarted = true;
    statNums.forEach(function(el){
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var duration = 1200;
      var startTime = null;
      function step(ts){
        if(!startTime) startTime = ts;
        var progress = Math.min((ts - startTime) / duration, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        var value = Math.round(eased * target);
        el.textContent = value + suffix;
        if(progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  var statBar = document.querySelector(".stat-bar");
  if(statBar && "IntersectionObserver" in window){
    var statIo = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          animateCounters();
          statIo.disconnect();
        }
      });
    }, { threshold: 0.3 });
    statIo.observe(statBar);
  } else {
    animateCounters();
  }

  /* ---------- HERO NETWORK (signature element) ---------- */
  function buildHeroNetwork(){
    var container = document.getElementById("heroNetwork");
    if(!container) return;
    var w = 1400, h = 640;
    var nodeCount = window.innerWidth < 720 ? 10 : 18;
    var nodes = [];
    for(var i=0; i<nodeCount; i++){
      nodes.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.85 + 20,
        r: Math.random() * 2 + 1.4
      });
    }
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");

    // connect nearby nodes
    var maxDist = 260;
    for(var a=0; a<nodes.length; a++){
      for(var b=a+1; b<nodes.length; b++){
        var dx = nodes[a].x - nodes[b].x;
        var dy = nodes[a].y - nodes[b].y;
        var dist = Math.sqrt(dx*dx + dy*dy);
        if(dist < maxDist){
          var line = document.createElementNS(svgNS, "line");
          line.setAttribute("x1", nodes[a].x);
          line.setAttribute("y1", nodes[a].y);
          line.setAttribute("x2", nodes[b].x);
          line.setAttribute("y2", nodes[b].y);
          line.setAttribute("stroke", "var(--border)");
          line.setAttribute("stroke-width", "1");
          line.setAttribute("opacity", (1 - dist / maxDist) * 0.6);
          svg.appendChild(line);
        }
      }
    }
    // nodes with pulse
    nodes.forEach(function(n, idx){
      var circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", n.x);
      circle.setAttribute("cy", n.y);
      circle.setAttribute("r", n.r);
      circle.setAttribute("fill", idx % 5 === 0 ? "var(--amber)" : "var(--accent)");
      circle.setAttribute("opacity", "0.85");

      var animR = document.createElementNS(svgNS, "animate");
      animR.setAttribute("attributeName", "opacity");
      animR.setAttribute("values", "0.85;0.25;0.85");
      animR.setAttribute("dur", (3 + Math.random()*3).toFixed(1) + "s");
      animR.setAttribute("repeatCount", "indefinite");
      animR.setAttribute("begin", (Math.random()*3).toFixed(1) + "s");
      circle.appendChild(animR);

      svg.appendChild(circle);
    });

    container.innerHTML = "";
    container.appendChild(svg);
  }

  /* ---------- FOOTER YEAR ---------- */
  var yearEl = document.getElementById("year");
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- INIT ---------- */
  initTheme();
  buildHeroNetwork();

  var resizeTimer;
  window.addEventListener("resize", function(){
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildHeroNetwork, 300);
  });
})();

/*!
 * heirwise-common.js — HeirWise 공통 스크립트 v1.0
 * 보안등급: 공유 가능 | 제작: HeirWise_Syn Dae Sik (申大湜)
 *
 * 이 파일 하나가 아래 세 가지를 전 페이지에 일괄 적용합니다.
 *   T-01  GA4 계측 (이벤트 6종)
 *   T-04  상담 폼 통일 (이메일 필드 추가 + 유입 계산기 기록)
 *   T-06  적용 법령 기준일 UI 표시 (프로젝트 규칙 5-3)
 *   시즌  명절 안내 상단 띠 + 하단 카드 (HW_CONFIG.SEASON, endAt 뒤 자동 종료)
 *
 * 각 페이지에는 </body> 바로 앞에 아래 한 줄만 넣으면 됩니다.
 *   <script src="heirwise-common.js" defer></script>
 *
 * 페이지별 옵션 (<body> 속성, 없으면 기본 동작)
 *   data-tool="노후진단"  GA4 tool 값을 파일명 대신 이 값으로 기록
 *   data-law="off"       적용 법령 기준일 칩·안내 상자를 넣지 않음
 *   data-season="off"    시즌 띠·카드를 넣지 않음 (SEASON.href 페이지 자신에도 넣지 않음)
 *   data-chat="off"      우하단 「물어보기」 챗봇 런처를 넣지 않음 (chat.html 자신에도 넣지 않음)
 *
 * 설정은 아래 HW_CONFIG 한 곳만 고치면 전 페이지에 반영됩니다.
 */
(function () {
  "use strict";

  /* ============================================================
     ① 설정 — 여기만 고치십시오
     ============================================================ */
  var HW_CONFIG = {
    // GA4 측정 ID. 발급 전에는 빈 문자열로 두십시오(콘솔에만 기록됨).
    GA4_ID: "G-7KFP0RMD2Z",                    // 예: "G-XXXXXXXXXX"

    // 리드 수집 엔드포인트.
    // 2026.09.07 — 비어 있던 동안 common.js 를 쓰는 페이지(inheritdebt 등)의 리드가
    // mailto 폴백으로만 나가 유실되고 있었습니다. calculator.html 의 배포 URL 로 연결합니다.
    LEAD_ENDPOINT: "https://script.google.com/macros/s/AKfycbxCzR8dnFsUsiesSX68BFv62IALmuDp82Rr4Z9uQtUglikwyRmFZ1Mvr7qPSpZhNq2HkQ/exec",

    // 협업 네트워크 합류 신청 엔드포인트 (2026.09.18 · 부록 A-11).
    // 리드·북게이트와 **분리된 별도 웹앱**입니다 — 09.14 book-gate 교훈에 따라
    // 한쪽 배포가 다른 쪽 접수를 끊지 않도록 엔드포인트를 섞지 않습니다.
    NETWORK_ENDPOINT: "https://script.google.com/macros/s/AKfycbxMMgjuTGVML2PYeFjCwk1nJ2LOLjidPaZ16fYor1RYkIRq6dIz356-m8MG4W0qCrqj/exec",

    // 연결 요청(connect) 온라인 접수 스위치 (v3.3, 2026-09-23).
    // 2026.09.24 열림 — 처리방침 9.24 시행 판(협업 연결 요청·연결 사실 기록)과 같은 날.
    // 전제: NETWORK_ENDPOINT 에 원장 v2(06_network-join_v2.gs)가 새 버전으로 배포되어 있어야 한다.
    // 문제가 생기면 false 로 되돌리면 connect.html 은 입력 확인 + 전화 안내로 돌아간다.
    NETWORK_CONNECT_OPEN: true,
    // 계산 서버 (v3.4, 2026-09-24 · 계산 로직 비공개 1단계). 07_calc-remote_v1.gs 배포 후 /exec URL 을 넣는다.
    // 비어 있으면 gift/ 는 지금처럼 로컬(gift.js)로 계산한다. 서버 실패 시에도 로컬로 같은 결과.
    CALC_ENDPOINT: "",
    // 연결 요청 화면·완료 화면에 보여 줄 응답 약속. 지킬 수 없는 기간에는 비우면("") 문구가 사라진다.
    NETWORK_REPLY_NOTE: "운영자가 직접 봅니다. 받은 날 하루 안에 먼저 전화드립니다.",

    // 적용 법령 기준일 (프로젝트 규칙 5-3)
    LAW: {
      asOf: "2027.01.03",
      short: "상증법 법률 제22150호",
      full: [
        "상속세 및 증여세법 — 법률 제22150호 (2027. 1. 1. 시행)",
        "같은 법 시행령 — 대통령령 제36741호 (2026. 10. 1. 시행)",
        "같은 법 시행규칙 — 재정경제부령 제15호 (2026. 3. 20. 시행)"
      ],
      notice: "정확한 세액은 세무전문가 상담이 필요합니다."
    },

    CONTACT: { tel: "010-2088-5383", email: "itart@finitart.com" },

    // 시즌 안내 — 상단 띠 + 하단 카드. 시각은 한국 시간(+09:00) ISO로 적고 Date.parse로 비교합니다.
    // endAt이 지나면 아무것도 넣지 않습니다. 페이지에서 끄려면 <body data-season="off">
    SEASON: {
      id: "chuseok-2026",
      holiday: "2026-09-25T00:00:00+09:00",      // 추석 당일
      holidayStart: "2026-09-24T00:00:00+09:00", // 연휴 시작
      holidayEnd: "2026-09-26T23:59:59+09:00",   // 연휴 끝
      endAt: "2026-09-26T00:00:00+09:00",        // 09-26 본부장님 결정으로 조기 종료(원래 10.02)
      href: "/chuseok.html"
    },

    // 공지 띠 — 책 개정판 등 한시 안내. endAt 이 지나면 아무것도 넣지 않음. 끄기 <body data-announce="off">
    // 닫으면 그 브라우저 세션 동안 숨김(sessionStorage hw_announce_<id>). GA4: announce_view / announce_click / announce_close
    ANNOUNCE: {
      id: "book-rev-2026-09",
      startAt: "2026-09-26T00:00:00+09:00",
      endAt: "2026-10-31T23:59:59+09:00",
      chip: "개정판",
      text: "『상속설계의 기술』 187쪽 개정판 — 2026년 개정 민법 반영 · 무료로 받기",
      href: "/book.html?utm_source=site&utm_medium=banner&utm_campaign=book_rev_2026"
    },

    DEBUG: false                   // true면 발생 이벤트를 콘솔에 출력 · URL ?hw_now=ISO 로 시즌 시각 덮어쓰기
  };
  window.HW_CONFIG = HW_CONFIG;

  var $ = function (id) { return document.getElementById(id); };
  var d = document;

  /* ============================================================
     ② T-01 — GA4 계측
     이벤트 6종: calc_view / calc_start / calc_complete / lead_submit
                 axis_select / sim_reach
     모든 이벤트에 tool(계산기명)·axis(pre=증여, post=상속, both=공통, retirement=노후, accident=사고 — AXIS_LABEL) 파라미터를 붙입니다.
     ============================================================ */

  // 페이지 식별 — body[data-tool] > #lead[data-tool] > 파일명 순으로 판정
  var PAGE_AXIS = {
    "natural-death":       { tool: "자연사상속세",   axis: "post" },
    "car-accident":        { tool: "교통사고",       axis: "post" },
    "industrial-accident": { tool: "산재",           axis: "post" },
    "fire-accident":       { tool: "화재",           axis: "post" },
    "insurance-two-faces": { tool: "보험유류분",     axis: "post" },
    "disability-trust":    { tool: "장애인신탁",     axis: "pre"  },
    "guardianship":        { tool: "후견갈림길",     axis: "pre"  },
    "gift-tax":            { tool: "증여세",         axis: "pre"  },
    "gift-10y":            { tool: "10년증여설계",   axis: "pre"  },
    "calculator":          { tool: "간이판정",       axis: "post" },
    "consult":             { tool: "상담신청",       axis: "both" },
    "index":               { tool: "홈",             axis: "both" }
  };

  // 축(axis) 허용값 — 목록에 없는 값은 "both" 로 본다. 메일 폴백의 축 표기도 여기서 가져간다
  var AXIS_LABEL = {
    pre: "사전축·증여", post: "사후축·상속", both: "공통",
    retirement: "노후", accident: "사고"
  };

  /* 주민등록번호 입력 차단 (2026-09-21) — 전화번호·날짜는 통과 */
  var HW_RRN_RE = /\b\d{6}\s*-?\s*[1-8]\d{6}\b/;
  function hwHasRRN(v) { return HW_RRN_RE.test(String(v == null ? "" : v)); }
  window.hwHasRRN = hwHasRRN;

  function normAxis(a) { return Object.prototype.hasOwnProperty.call(AXIS_LABEL, a) ? a : "both"; }

  function detectPage() {
    var b = d.body || {};
    var ds = b.dataset || {};
    if (ds.tool) return { tool: ds.tool, axis: normAxis(ds.axis) };
    var slug = (location.pathname.split("/").pop() || "index.html")
                 .replace(/\.html?$/i, "") || "index";
    var hit = PAGE_AXIS[slug];
    return hit ? { tool: hit.tool, axis: normAxis(hit.axis) } : { tool: slug, axis: "both" };
  }
  var PAGE = detectPage();

  /* ② 페이지 이름표 (2026-09-26) — 위치 띠와 GA4 page_title 이 같은 이름을 쓴다.
     <title> 문구를 바꿔도 GA4 「페이지 제목」 보고서가 갈라지지 않게 하려는 것. 새 페이지를 만들면 여기에 한 줄 추가. */
  var TOOLS = ["계산·진단 도구", "/#tools"], TALK = ["상담·운영자", "/about.html"], NET = ["협업 전문가 합류", "/network/join.html"], MAPS = ["인생 변곡점 지도", "/lifemap/"];
  var PAGE_NAMES = {
    "/": [null, "홈"],
    "/lifemap/": [null, "인생 변곡점 지도"],
    "/calculator.html": [TOOLS, "상속 종합 계산기"],
    "/inheritdebt.html": [TOOLS, "상속채무 진단"],
    "/gift/": [TOOLS, "부모님께 받는 돈"],
    "/retirement/": [TOOLS, "노후자금 진단"],
    "/retirement/detail.html": [TOOLS, "연금 현황 상세 입력"],
    "/natural-death.html": [TOOLS, "자연사 상속세 계산기"],
    "/car-accident.html": [TOOLS, "교통사고 보상금 계산기"],
    "/fire-accident.html": [TOOLS, "화재 사고 보상금 계산기"],
    "/industrial-accident.html": [TOOLS, "산재 급여 계산기"],
    "/disability-trust.html": [TOOLS, "장애인 신탁·보험 계산기"],
    "/guardianship.html": [TOOLS, "후견 갈림길 안내"],
    "/insurance-two-faces.html": [TOOLS, "보험금의 두 얼굴 계산기"],
    "/ceo-diagnosis.html": [TOOLS, "법인 대표 진단"],
    "/ceo/safety.html": [TOOLS, "사업장 안전 의무 목록"],
    "/about.html": [null, "운영자 소개"],
    "/consult.html": [TALK, "무료 상담 신청"],
    "/booking.html": [TALK, "상담 예약"],
    "/services/": [TALK, "운영자가 하는 일"],
    "/book.html": [null, "책 받기 — 상속설계의 기술"],
    "/chuseok.html": [null, "추석 전에, 다섯 가지만"],
    "/network/": [null, "협업 전문가 합류"],
    "/network/connect.html": [NET, "전문가 연결 요청"],
    "/network/join.html": [null, "협업 전문가 합류"],
    "/network/for-partners.html": [NET, "협업 신청"],
    "/network/principles.html": [NET, "운영 원칙"],
    "/chat.html": [TALK, "물어보기"],
    "/stories.html": [null, "우리 집 사연"],
    "/privacy.html": [null, "개인정보처리방침"],
    "/privacy-2026-09-22.html": [null, "개인정보처리방침 (09.22 판)"]
  };
  function normPath(p) { return (p || "/").replace(/\/index\.html?$/i, "/"); }
  function pageName() {
    var p = normPath(location.pathname), hit = PAGE_NAMES[p];
    var m = p.match(/^\/lifemap\/(\d0)\/$/);
    if (m) return [MAPS, (m[1] === "70" ? "70대 이상" : m[1] + "대") + "의 변곡점"];
    if (hit) return hit;
    var t = (d.title || "").split(/ [|—] /)[0].trim();
    return [null, t || p];
  }
  var PAGE_NAME = pageName();

  // gtag 부트스트랩
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  /* 10-12: 운영자 본인 방문 표시 — 주소 끝에 ?hw_internal=1 로 한 번 열면 그 브라우저는
     계속 traffic_type=internal 로 기록된다(?hw_internal=0 으로 해제). IP가 바뀌는 휴대폰도 제외 가능.
     GA4 관리 > 데이터 필터 「Internal Traffic」(traffic_type=internal 제외)를 활성으로 둘 때 보고서에서 빠진다. */
  var HW_INTERNAL = false;
  try {
    var qInt = new URLSearchParams(location.search).get("hw_internal");
    if (qInt === "1") localStorage.setItem("hw_internal", "1");
    if (qInt === "0") localStorage.removeItem("hw_internal");
    HW_INTERNAL = localStorage.getItem("hw_internal") === "1";
  } catch (e) {}

  if (HW_CONFIG.GA4_ID) {
    var g = d.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(HW_CONFIG.GA4_ID);
    d.head.appendChild(g);
    gtag("js", new Date());
    var gaCfg = {
      send_page_view: true,
      // 09-26: /index.html 과 / 를 한 페이지로, 제목은 이름표로 고정 → 「인기 페이지」가 한 줄로 모인다
      page_title: PAGE_NAME[1],
      page_location: location.origin + normPath(location.pathname) + location.search
    };
    if (HW_INTERNAL) gaCfg.traffic_type = "internal";
    gtag("config", HW_CONFIG.GA4_ID, gaCfg);
  }

  var fired = {};
  function hwTrack(name, params, once) {
    if (once) { if (fired[name]) return; fired[name] = true; }
    var payload = params || {};
    payload.tool = PAGE.tool;
    payload.axis = PAGE.axis;
    payload.page_path = location.pathname;
    if (HW_CONFIG.GA4_ID) { gtag("event", name, payload); }
    if (HW_CONFIG.DEBUG || !HW_CONFIG.GA4_ID) {
      try { console.log("[HW event]", name, payload); } catch (e) {}
    }
  }
  window.hwTrack = hwTrack;

  var calcBtn = $("calcBtn");
  // 탭형·실시간 계산기(calcBtn 없음)도 계산기로 인식합니다.
  var resultEl = d.querySelector("[data-hw-result]") || $("taxRes") || $("result");
  var isCalc = !!(calcBtn || resultEl);

  // calc_view — 계산기가 있는 페이지 진입
  if (isCalc) hwTrack("calc_view", {}, true);

  // calc_start — 계산기 안에서 첫 입력이 일어난 시점
  if (isCalc) {
    var startHandler = function () { hwTrack("calc_start", {}, true); };
    d.querySelectorAll("input, select").forEach(function (el) {
      if (el.closest("#lead, .lead, #emailSec, .email-section")) return;
      el.addEventListener("input", startHandler, { once: false });
      el.addEventListener("change", startHandler, { once: false });
    });
    d.querySelectorAll(".seg button, .modeseg button, .presets button").forEach(function (el) {
      el.addEventListener("click", startHandler);
    });
  }

  // calc_complete — 계산 버튼 클릭 (페이지 자체 계산 로직은 그대로 동작)
  if (calcBtn) {
    calcBtn.addEventListener("click", function () {
      hwTrack("calc_complete", { has_result: true });
    });
  } else if (resultEl) {
    // 실시간 계산형: 결과 영역에 값이 채워지는 순간 1회 발화
    var seen = (resultEl.textContent || "").trim();
    var mo = new MutationObserver(function () {
      var now = (resultEl.textContent || "").trim();
      if (now && now !== seen) {
        hwTrack("calc_complete", { has_result: true }, true);
        mo.disconnect();
      }
    });
    mo.observe(resultEl, { childList: true, subtree: true, characterData: true });
  }

  // axis_select — 홈의 생전/사후 2갈래 분기 클릭 (T-11에서 사용)
  d.querySelectorAll("[data-axis-select]").forEach(function (el) {
    el.addEventListener("click", function () {
      hwTrack("axis_select", { selected_axis: el.getAttribute("data-axis-select") });
    });
  });

  // sim_reach — 10년 증여 설계 시뮬레이터 결과 도달 (T-14에서 사용)
  var simEl = d.querySelector("[data-sim-result]");
  if (simEl && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { hwTrack("sim_reach", {}, true); io.disconnect(); }
      });
    }, { threshold: 0.4 });
    io.observe(simEl);
  }

  /* ============================================================
     ③ T-06 — 적용 법령 기준일 UI 표시
     header의 lawbar에 기준일 칩을 붙이고, 결과/면책 영역 위에
     근거 법령 블록을 삽입합니다.
     ============================================================ */

  function injectLawStyles() {
    if ($("hw-law-style")) return;
    var st = d.createElement("style");
    st.id = "hw-law-style";
    st.textContent = [
      ".hw-lawbase{margin-top:16px;padding:14px 16px;border:1.5px solid #C2CAD6;",
      "border-left:5px solid #2255AA;border-radius:10px;background:#EEF3FA;",
      "font-size:14px;line-height:1.75;color:#111827}",
      ".hw-lawbase .hw-h{font-size:14.5px;font-weight:800;color:#1A3C6D;",
      "margin-bottom:7px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".hw-lawbase .hw-asof{background:#1A3C6D;color:#fff;font-size:14px;font-weight:800;",
      "padding:3px 9px;border-radius:6px;letter-spacing:.02em}",
      ".hw-lawbase ul{margin:0;padding-left:18px}",
      ".hw-lawbase li{margin:2px 0}",
      ".hw-lawbase .hw-note{margin-top:9px;font-size:14px;color:#7C2D12;font-weight:700}",
      ".hw-lawbase a{color:inherit;text-decoration:underline;text-underline-offset:3px}",
      /* 리드 폼 접근성 — placeholder 대신 상시 노출 라벨 */
      "#lead .hw-lb{display:block;font-size:13px;font-weight:800;color:#fff;margin:0 0 4px}",
      "#lead .hw-lb .hw-req{color:#FFD34D;margin-left:4px}",
      "#lead input[type=text]{font-size:16px!important;padding:12px 13px!important}",
      "#lead .consent input{width:20px!important;height:20px!important}",
      "@media (prefers-color-scheme: dark){.hw-lawbase{background:#13243D;border-color:#3B4C66;border-left-color:#9CC3F0;color:#E5EDF6}.hw-lawbase .hw-h{color:#9CC3F0}.hw-lawbase .hw-asof{background:#9CC3F0;color:#0E141D}.hw-lawbase .hw-note{color:#FDBA74}}"
    ].join("");
    d.head.appendChild(st);
  }

  function injectLawUI() {
    injectLawStyles();

    // <body data-law="off"> — 상증법과 무관한 페이지(노후 진단 등)는 법령 UI를 넣지 않음
    if (d.body && d.body.getAttribute("data-law") === "off") return;

    // (1) 헤더 lawbar에 기준일 칩 추가
    var bar = d.querySelector("header.hd .lawbar");
    if (bar && !bar.querySelector("[data-hw-asof]")) {
      var chip = d.createElement("span");
      chip.setAttribute("data-hw-asof", "1");
      chip.textContent = "적용 법령 기준일 " + HW_CONFIG.LAW.asOf;
      bar.appendChild(chip);
    }

    // (2) 근거 법령 블록 삽입 — 지정 위치 > 면책문 > 푸터 앞 > 본문 끝 순으로
    if (d.querySelector(".hw-lawbase")) return;
    var host = d.querySelector("[data-hw-lawbase]") || d.querySelector(".disc") || d.querySelector("footer");
    var mode = "before";
    if (!host) {
      host = d.querySelector(".wrap") || d.querySelector("main") || d.body;
      mode = "append";
    }
    if (host) {
      var box = d.createElement("div");
      box.className = "hw-lawbase";
      var lis = HW_CONFIG.LAW.full.map(function (t) {
        return "<li>" + t + "</li>";
      }).join("");
      box.innerHTML =
        '<div class="hw-h">적용 법령 기준일' +
        '<span class="hw-asof">' + HW_CONFIG.LAW.asOf + "</span></div>" +
        "<ul>" + lis + "</ul>" +
        '<div class="hw-note">' + HW_CONFIG.LAW.notice +
        ' &nbsp;→&nbsp; <a href="/consult.html" style="color:inherit">무료 상담 신청</a></div>';
      if (mode === "append") { box.style.margin = "18px auto"; box.style.maxWidth = "760px"; host.appendChild(box); }
      else { host.parentNode.insertBefore(box, host); }
    }
  }

  /* ============================================================
     ④ T-04 — 상담 폼 통일
     · 이메일 필드가 없는 페이지에 자동 추가
     · 유입 계산기명(tool)·축(axis)·계산결과를 payload에 기록
     · 검증·전송 로직을 이 파일 하나로 일원화 (페이지별 중복 제거)
     ============================================================ */

  function unifyLeadForm() {
    var box = $("lead");
    if (!box) return;

    var tool = box.dataset.tool || PAGE.tool;

    // (0) 상시 노출 라벨 부착 — placeholder만 있으면 입력 시작 시 항목명이 사라집니다
    function label(inputId, text, required) {
      var inp = $(inputId);
      if (!inp || d.querySelector('label[for="' + inputId + '"]')) return;
      var lb = d.createElement("label");
      lb.className = "hw-lb";
      lb.setAttribute("for", inputId);
      lb.innerHTML = text + (required ? '<span class="hw-req">필수</span>' : "");
      inp.parentNode.insertBefore(lb, inp);
      inp.setAttribute("aria-label", text);
    }

    // (1) 이메일 입력란 추가 — 기존 페이지에는 성함·연락처만 있습니다
    if (!$("ldEmail")) {
      var phone = $("ldPhone");
      var email = d.createElement("input");
      email.type = "text";
      email.id = "ldEmail";
      email.placeholder = "이메일 (결과 리포트 받을 주소)";
      email.setAttribute("autocomplete", "email");
      email.setAttribute("inputmode", "email");
      if (phone && phone.parentNode) {
        phone.parentNode.insertBefore(email, phone.nextSibling);
      } else {
        box.insertBefore(email, box.querySelector(".consent") || null);
      }
    }

    label("ldName",  "성함", true);
    label("ldPhone", "연락처", true);
    label("ldEmail", "이메일", false);
    if ($("ldName"))  $("ldName").setAttribute("autocomplete", "name");
    if ($("ldPhone")) { $("ldPhone").setAttribute("autocomplete", "tel"); $("ldPhone").setAttribute("inputmode", "tel"); }

    // (2) 동의 문구를 실제 수집 항목과 일치시킴
    var consentText = box.querySelector(".consent span");
    if (consentText) {
      consentText.textContent =
        "개인정보 수집·이용에 동의합니다. (목적: 상담 연락 및 결과 리포트 발송 / " +
        "항목: 성함·연락처·이메일·계산 입력값 / 보유: 1년 / 거부 시 상담이 제한될 수 있습니다)";
    }

    // (3) 페이지 자체 리스너를 제거하고 통합 핸들러로 교체
    var oldBtn = $("ldSend");
    if (!oldBtn) return;
    var btn = oldBtn.cloneNode(true);
    oldBtn.parentNode.replaceChild(btn, oldBtn);

    btn.addEventListener("click", function () {
      var msg = $("ldMsg");
      if (msg) msg.className = "msg";
      function fail(t) { if (msg) { msg.className = "msg err"; msg.textContent = t; } }

      var name  = (($("ldName")  || {}).value || "").trim();
      var phone = (($("ldPhone") || {}).value || "").trim();
      var mail  = (($("ldEmail") || {}).value || "").trim();
      var agree = ($("ldAgree") || {}).checked;

      if (!name) { return fail("성함을 입력해 주세요."); }
      if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(phone.replace(/\s/g, ""))) {
        return fail("연락처 형식을 확인해 주세요. (예: 010-1234-5678)");
      }
      if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) {
        return fail("이메일 형식을 확인해 주세요.");
      }
      if (!agree) { return fail("개인정보 수집·이용 동의가 필요합니다."); }
      if (hwHasRRN(name) || hwHasRRN(mail)) {
        return fail("주민등록번호는 적지 말아 주세요. 지우고 다시 보내 주세요.");
      }

      var payload = {
        type: "lead",
        tool: tool,                       // 유입 계산기명
        axis: PAGE.axis,                  // pre(증여) / post(상속)
        name: name, phone: phone, email: mail,
        result: window.__lastResult || "(계산 전)",
        inputs: window.__lastInputs || {},
        lawAsOf: HW_CONFIG.LAW.asOf,
        page: location.href,
        referrer: d.referrer || "",
        ts: new Date().toISOString()
      };

      hwTrack("lead_submit", { has_email: !!mail, has_result: !!window.__lastResult });

      if (HW_CONFIG.LEAD_ENDPOINT) {
        if (msg) msg.textContent = "전송 중…";
        sendViaIframe(payload, msg, btn);
      } else {
        mailFallback(payload, msg);
      }
    });
  }

  /* 숨은 iframe + form POST 전송.
     no-cors fetch 는 응답을 읽을 수 없어 실패해도 성공처럼 보입니다(Day 06 교훈).
     Apps Script 는 e.parameter.data 로 수신하고, doPost 는 payload.type 으로 라우팅합니다.
     iframe 생성 자체가 막힌 경우에만 메일 앱 폴백으로 내려갑니다. */
  function sendViaIframe(payload, msg, btn) {
    try {
      var old = d.getElementById("_hwSink");
      if (old) old.remove();

      var ifr = d.createElement("iframe");
      ifr.id = "_hwSink"; ifr.name = "_hwSink"; ifr.style.display = "none";
      d.body.appendChild(ifr);

      var f = d.createElement("form"); f.acceptCharset = "UTF-8";
      f.method = "POST"; f.action = HW_CONFIG.LEAD_ENDPOINT;
      f.target = "_hwSink"; f.style.display = "none";

      var i = d.createElement("input");
      i.type = "hidden"; i.name = "data"; i.value = JSON.stringify(payload);
      f.appendChild(i); d.body.appendChild(f);

      var settled = false;
      ifr.addEventListener("load", function () {
        if (settled) return; settled = true;
        if (msg) { msg.className = "msg"; msg.textContent = "신청이 접수되었습니다. 곧 연락드리겠습니다."; }
        if (btn) btn.disabled = true;
      });

      f.submit();
      setTimeout(function () { try { f.remove(); } catch (e) {} }, 3000);

      // 응답이 끝내 오지 않으면 사용자에게 실패를 숨기지 않습니다.
      setTimeout(function () {
        if (settled) return; settled = true;
        if (msg) {
          msg.className = "msg err";
          msg.textContent = "전송 확인이 되지 않았습니다. " + HW_CONFIG.CONTACT.email +
                            " 또는 ☎ " + HW_CONFIG.CONTACT.tel + " 로 연락 주시면 바로 확인하겠습니다.";
        }
      }, 12000);
    } catch (e) {
      mailFallback(payload, msg);
    }
  }

  function mailFallback(p, msg) {
    var body =
      "[HeirWise 상담신청]\n\n" +
      "계산기: " + p.tool + " (" + (AXIS_LABEL[p.axis] || AXIS_LABEL.both) + ")\n" +
      "성함: " + p.name + "\n연락처: " + p.phone + "\n이메일: " + (p.email || "-") + "\n\n" +
      "계산결과: " + p.result + "\n\n" +
      "입력값: " + JSON.stringify(p.inputs) + "\n" +
      "적용 법령 기준일: " + p.lawAsOf + "\n" +
      "유입: " + (p.referrer || "직접") + "\n시각: " + p.ts;
    window.location.href =
      "mailto:" + HW_CONFIG.CONTACT.email +
      "?subject=" + encodeURIComponent("[상담신청] " + p.name + " · " + p.tool) +
      "&body=" + encodeURIComponent(body);
    if (msg) {
      msg.className = "msg";
      msg.textContent = "메일 앱이 열립니다. 그대로 전송해 주세요. (안 열리면 ☎ " + HW_CONFIG.CONTACT.tel + ")";
    }
  }

  /* ============================================================
     ⑤ 시즌 안내 — 상단 띠 + 하단 카드
     · 구간: pre(연휴 전, D-n) / holiday(연휴) / post(연휴 뒤 ~ endAt) / 그 뒤 null(넣지 않음)
     · D-n은 한국 시간 자정 기준 날짜 차이. 사용자 기기 시간대와 무관
     · 띠 닫기: sessionStorage hw_season_banner_closed (그 브라우저 세션 동안)
     · 카드 닫기: localStorage hw_season_card_hide_until (ISO, 7일)
     · 색: 페이지마다 CSS 변수가 달라 index.html 변수 값을 --hws-* 로 옮겨 씀.
       다크 여부는 페이지 실제 배경 밝기로 판정(다크 모드가 없는 페이지에 다크 띠가 뜨지 않게)
     ============================================================ */
  var KST_MS = 9 * 3600 * 1000, DAY_MS = 86400000;

  function seasonNow() {
    var t = Date.now();
    if (HW_CONFIG.DEBUG) {
      // 검증용 — ?hw_now=2026-09-20T10:00:00+09:00 ('+'가 공백으로 바뀐 경우도 복원)
      var m = /[?&]hw_now=([^&#]+)/.exec(location.search);
      if (m) {
        var p = Date.parse(decodeURIComponent(m[1]).replace(/ /g, "+"));
        if (!isNaN(p)) t = p;
      }
    }
    return t;
  }

  function kstDay(t) { return Math.floor((t + KST_MS) / DAY_MS); }

  function seasonPhase(S, now) {
    if (now >= Date.parse(S.endAt) + 1000) return null;       // 23:59:59 초 단위 끝까지 포함
    if (now < Date.parse(S.holidayStart)) return "pre";
    if (now < Date.parse(S.holidayEnd) + 1000) return "holiday";
    return "post";
  }

  function seasonDaysLeft(S, now) { return kstDay(Date.parse(S.holiday)) - kstDay(now); }

  var SEASON_COPY = {
    pre: {
      chip: function (n) { return "추석까지 D-" + n; }, chipHidden: false,
      bar: "가족이 모이기 전에 볼 다섯 가지",
      title: "추석 전에, 다섯 가지만 확인하세요",
      desc: "상속인·미리 받은 재산·빚과 보증·유언장·법인 대표. 우리 집에 해당하는 것부터 하나씩 보시면 됩니다."
    },
    holiday: {
      chip: function () { return "연휴"; }, chipHidden: true,
      bar: "가족이 모인 자리에서 볼 다섯 가지",
      title: "가족이 모인 자리에서, 다섯 가지만 확인하세요",
      desc: "말로 꺼내기 어려우면 이 화면을 함께 보세요. 우리 집에 해당하는 것부터 하나씩 보시면 됩니다."
    },
    post: {
      chip: function () { return "정리"; }, chipHidden: true,
      bar: "연휴에 나눈 이야기, 이렇게 정리하세요",
      title: "연휴에 나눈 이야기, 이렇게 정리하세요",
      desc: "다섯 가지에 맞춰 하나씩 짚어 보세요."
    }
  };

  function injectSeasonStyles() {
    if ($("hw-season-style")) return;
    var st = d.createElement("style");
    st.id = "hw-season-style";
    st.textContent = [
      ".hws-bar,.hws-card{--hws-bg:#FDF1D6;--hws-ink:#1B1B1B;--hws-ink2:#4A453D;--hws-edge:#8A5A00;",
      "--hws-act:#0C5C48;--hws-act-hover:#094536;--hws-act-ink:#FFFFFF;--hws-focus:#0C5C48;",
      "box-sizing:border-box;font-family:inherit;line-height:1.5;letter-spacing:normal;word-break:keep-all;overflow-wrap:anywhere;",
      "background:var(--hws-bg);color:var(--hws-ink)}",
      ".hws-bar[data-hws-scheme=dark],.hws-card[data-hws-scheme=dark]{--hws-bg:#302713;--hws-ink:#F3F0EA;--hws-ink2:#B6BDCA;",
      "--hws-edge:#FFC64D;--hws-act:#54CFA8;--hws-act-hover:#7FE0C0;--hws-act-ink:#14161B;--hws-focus:#FFC64D}",
      ".hws-bar *,.hws-card *{box-sizing:border-box}",
      /* 상단 띠 */
      ".hws-bar{border-bottom:2px solid var(--hws-edge)}",
      ".hws-bar .hws-bar-in{max-width:1120px;margin:0 auto;padding:0 4px 0 16px;display:flex;align-items:center;gap:8px;min-height:48px}",
      ".hws-bar .hws-bar-link{flex:1 1 auto;display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;min-height:48px;padding:8px 0;",
      "color:var(--hws-ink);text-decoration:none;font-size:18px;font-weight:700;line-height:1.4;border-radius:8px}",
      ".hws-bar .hws-bar-link:hover .hws-bar-txt{text-decoration:underline;text-underline-offset:4px}",
      ".hws-chip{display:inline-flex;align-items:center;min-height:32px;padding:0 12px;border:2px solid var(--hws-edge);",
      "border-radius:999px;font-size:18px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}",
      /* 닫기 버튼 (띠·카드 공통) */
      ".hws-bar .hws-x,.hws-card .hws-x{flex:none;width:44px;height:44px;min-width:44px;margin:0;padding:0;display:inline-grid;place-items:center;",
      "border:2px solid transparent;border-radius:8px;background:transparent;color:var(--hws-ink);font:inherit;font-size:22px;line-height:1;cursor:pointer;",
      "transition:border-color 150ms ease-out}",
      ".hws-bar .hws-x:hover,.hws-card .hws-x:hover{border-color:var(--hws-edge)}",
      ".hws-bar a:focus-visible,.hws-bar button:focus-visible,.hws-card a:focus-visible,.hws-card button:focus-visible{outline:3px solid var(--hws-focus);outline-offset:2px}",
      /* 하단 카드 — 모달 아님(오버레이·포커스 가두기 없음) */
      ".hws-card{position:fixed;right:24px;bottom:24px;z-index:55;width:calc(100% - 48px);max-width:380px;margin:0;",
      "border:2px solid var(--hws-edge);border-radius:16px;padding:20px;",
      "transition:opacity 150ms ease-out,transform 150ms ease-out}",
      ".hws-card[data-hws-enter]{opacity:0;transform:translateY(12px)}",
      ".hws-card .hws-x{position:absolute;top:8px;right:8px}",
      ".hws-card .hws-card-t{margin:0 48px 8px 0;font-size:22px;font-weight:800;line-height:1.35;letter-spacing:-.02em;text-wrap:balance;color:var(--hws-ink)}",
      ".hws-card .hws-card-d{margin:0 0 16px;font-size:18px;line-height:1.6;color:var(--hws-ink2);text-wrap:pretty}",
      ".hws-card .hws-card-b{display:grid;gap:8px}",
      ".hws-card .hws-btn{display:flex;align-items:center;justify-content:center;min-height:48px;padding:8px 16px;border-radius:8px;",
      "font-size:18px;font-weight:800;line-height:1.3;text-align:center;text-decoration:none;",
      "transition:background-color 150ms ease-out,border-color 150ms ease-out,transform 150ms ease-out}",
      ".hws-card .hws-btn:active{transform:scale(.97)}",
      ".hws-card .hws-btn-p{background:var(--hws-act);color:var(--hws-act-ink);border:2px solid var(--hws-act)}",
      ".hws-card .hws-btn-p:hover{background:var(--hws-act-hover);border-color:var(--hws-act-hover)}",
      ".hws-card .hws-btn-g{background:transparent;color:var(--hws-ink);border:2px solid var(--hws-ink2)}",
      ".hws-card .hws-btn-g:hover{border-color:var(--hws-ink)}",
      ".hws-card .hws-ask{display:flex;align-items:center;min-height:44px;margin-top:6px;font-size:16px;font-weight:800;color:var(--hws-ink);text-decoration:underline;text-underline-offset:4px}",
      "@media (max-width:599.98px){.hws-card{left:0;right:0;bottom:0;width:auto;max-width:none;border-width:2px 0 0;",
      "border-radius:16px 16px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}",
      ".hws-card .hws-x{top:6px;right:6px}.hws-card[data-hws-enter]{transform:translateY(100%)}}",
      /* 확대(400%) 등 세로가 짧은 화면 — 떠 있는 카드가 본문을 덮지 않게 문서 흐름 안으로 */
      "@media (max-height:480px){.hws-card{position:static;width:auto;max-width:none;margin:16px;border-radius:16px;border-width:2px}}",
      "@media (prefers-reduced-motion:reduce){.hws-card,.hws-card .hws-btn,.hws-bar .hws-x,.hws-card .hws-x{transition:none}",
      ".hws-card[data-hws-enter]{transform:none}.hws-card .hws-btn:active{transform:none}}",
      "@media print{.hws-bar,.hws-card{display:none!important}}"
    ].join("");
    d.head.appendChild(st);
  }

  // 페이지 실제 배경이 어두운지 — body → html 순으로 불투명한 배경색을 찾음
  function pageIsDark() {
    var els = [d.body, d.documentElement];
    for (var i = 0; i < els.length; i++) {
      var m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(els[i]).backgroundColor || "");
      if (!m) continue;
      var p = m[1].split(",").map(parseFloat);
      if (p.length === 4 && p[3] === 0) continue;
      return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255 < 0.5;
    }
    return false;
  }

  function nextFocusableAfter(el) {
    var list = d.querySelectorAll("a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])");
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (el.contains(c)) continue;
      if (el.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING && c.getClientRects().length) return c;
    }
    return null;
  }

  function injectSeason() {
    var S = HW_CONFIG.SEASON;
    if (!S || !d.body) return;
    if (d.body.getAttribute("data-season") === "off") return;
    var norm = function (p) { return (p || "").replace(/\.html?$/i, "").replace(/\/$/, ""); };
    if (norm(location.pathname) === norm(S.href)) return;       // 안내 대상 페이지 자신에는 넣지 않음

    var now = seasonNow();
    var phase = seasonPhase(S, now);
    if (!phase) return;                                         // endAt 이후 — DOM에 아무것도 넣지 않음

    var copy = SEASON_COPY[phase];
    var chipText = copy.chip(seasonDaysLeft(S, now));
    var base = { season: S.id, phase: phase };
    function ev(name, btn) {
      var p = { season: base.season, phase: base.phase };
      if (btn) p.btn = btn;
      hwTrack(name, p);
    }

    injectSeasonStyles();
    var themed = [];
    function applyScheme() {
      var s = pageIsDark() ? "dark" : "light";
      themed.forEach(function (el) { el.setAttribute("data-hws-scheme", s); });
    }
    // 테마 전환 버튼(data-theme)·OS 설정 변경을 따라감
    new MutationObserver(applyScheme).observe(d.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      if (mq.addEventListener) mq.addEventListener("change", applyScheme);
      else if (mq.addListener) mq.addListener(applyScheme);
    }

    /* (1) 상단 띠 */
    var barClosed = false;
    try { barClosed = sessionStorage.getItem("hw_season_banner_closed") === "1"; } catch (e) {}
    if (!barClosed) {
      var bar = d.createElement("div");
      bar.className = "hws-bar";
      bar.innerHTML =
        '<div class="hws-bar-in">' +
          '<a class="hws-bar-link" href="' + S.href + '">' +
            '<span class="hws-chip"' + (copy.chipHidden ? ' aria-hidden="true"' : "") + ">" + chipText + "</span>" +
            '<span class="hws-bar-txt">' + copy.bar + ' <span aria-hidden="true">→</span></span>' +
          "</a>" +
          '<button type="button" class="hws-x" aria-label="추석 안내 닫기"><span aria-hidden="true">✕</span></button>' +
        "</div>";
      var first = d.body.firstElementChild;
      if (first && first.matches("a.skip, a.skip-link, a[href='#main']")) first = first.nextElementSibling;
      d.body.insertBefore(bar, first);
      themed.push(bar);

      bar.querySelector(".hws-bar-link").addEventListener("click", function () { ev("season_banner_click", "bar"); });
      bar.querySelector(".hws-x").addEventListener("click", function () {
        var next = nextFocusableAfter(bar);
        try { sessionStorage.setItem("hw_season_banner_closed", "1"); } catch (e) {}
        ev("season_banner_close", "x");
        bar.remove();
        if (next) next.focus({ preventScroll: true });
      });
      ev("season_banner_view");
    }

    /* (2) 하단 카드 — 스크롤 30% 또는 8초 중 먼저 오는 시점에 1회 */
    var hideUntil = NaN;
    try { hideUntil = Date.parse(localStorage.getItem("hw_season_card_hide_until") || ""); } catch (e) {}
    if (!isNaN(hideUntil) && hideUntil > now) { applyScheme(); return; }

    var shown = false, timer = 0;
    function onScroll() {
      var h = d.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && window.scrollY / h >= 0.3) showCard();
    }
    function showCard() {
      if (shown) return;
      shown = true;
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);

      var card = d.createElement("div");
      card.className = "hws-card";
      card.setAttribute("data-hws-enter", "");
      card.innerHTML =
        '<p class="hws-card-t">' + copy.title + "</p>" +
        '<p class="hws-card-d">' + copy.desc + "</p>" +
        '<div class="hws-card-b">' +
          '<a class="hws-btn hws-btn-p" data-btn="five" href="' + S.href + '">다섯 가지 보기 · 1분</a>' +
          '<a class="hws-btn hws-btn-g" data-btn="print" href="' + S.href + '#get">인쇄용 한 장 받기</a>' +
        "</div>" +
        (phase !== "pre" ? '<a class="hws-ask" data-btn="ask" href="/network/connect.html?src=season-' + phase + '">' +
          (phase === "post" ? "나눈 이야기, 우리 집 경우 물어보기 →" : "가족이 모인 김에, 우리 집 경우 물어보기 →") + "</a>" : "") +
        '<button type="button" class="hws-x" aria-label="추석 안내 카드 닫기"><span aria-hidden="true">✕</span></button>';
      d.body.appendChild(card);
      themed.push(card);
      applyScheme();

      // 화면 아래에 붙은 고정 막대(예: booking.html 하단 버튼 줄)가 있으면 그 위로 띄움
      function avoidBottomBars() {
        if (getComputedStyle(card).position !== "fixed") { card.style.marginBottom = ""; return; }
        var vh = window.innerHeight, lift = 0, all = d.body.getElementsByTagName("*");
        for (var i = 0; i < all.length; i++) {
          var el = all[i];
          if (el === card || card.contains(el) || getComputedStyle(el).position !== "fixed") continue;
          var r = el.getBoundingClientRect();
          if (r.height > 0 && r.bottom >= vh - 2 && r.top > vh / 2 && r.width >= window.innerWidth / 2) lift = Math.max(lift, vh - r.top);
        }
        card.style.marginBottom = lift ? lift + "px" : "";
      }
      avoidBottomBars();
      window.addEventListener("resize", avoidBottomBars);

      requestAnimationFrame(function () { requestAnimationFrame(function () { card.removeAttribute("data-hws-enter"); }); });

      function closeCard(btn) {
        try { localStorage.setItem("hw_season_card_hide_until", new Date(seasonNow() + 7 * DAY_MS).toISOString()); } catch (e) {}
        ev("season_card_close", btn);
        if (card.contains(d.activeElement)) d.activeElement.blur();
        d.removeEventListener("keydown", onKey);
        window.removeEventListener("resize", avoidBottomBars);
        card.remove();
      }
      function onKey(e) {
        if (e.key !== "Escape" && e.key !== "Esc") return;
        // 페이지의 진짜 모달(예: 사례 이미지 확대)이 열려 있으면 그쪽 Esc에 양보
        var modals = d.querySelectorAll("[aria-modal='true']");
        for (var i = 0; i < modals.length; i++) { if (modals[i].getClientRects().length) return; }
        closeCard("esc");
      }
      d.addEventListener("keydown", onKey);
      card.querySelector(".hws-x").addEventListener("click", function () { closeCard("x"); });
      Array.prototype.forEach.call(card.querySelectorAll("a[data-btn]"), function (a) {
        a.addEventListener("click", function () { ev("season_card_click", a.getAttribute("data-btn")); });
      });
      ev("season_card_view");
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    timer = setTimeout(showCard, 8000);
    applyScheme();
  }


  /* ------------------------------------------------------------
     개인정보처리방침 링크 (2026-09-21)
     페이지마다 푸터 구조가 달라, 없는 곳에만 공통으로 한 줄 넣는다.
     - 이미 /privacy.html 링크가 있으면 아무것도 하지 않음
     - privacy.html 자신에는 넣지 않음
     ------------------------------------------------------------ */
  function injectPrivacyLink() {
    if ($("hw-privacy-line")) return;

    var inNetwork = location.pathname.indexOf("/network/") === 0;
    var onPrivacy = /\/privacy\.html$/.test(location.pathname);
    var needPrivacy = !onPrivacy && !d.querySelector('a[href$="privacy.html"]');
    var needPartner = !inNetwork && !d.querySelector('a[href*="for-partners"],a[href*="network/join"]');
    if (!needPrivacy && !needPartner) return;

    var css = "color:inherit;text-decoration:underline;padding:8px 12px;display:inline-block;min-height:44px;box-sizing:border-box";
    var line = d.createElement("div");
    line.id = "hw-privacy-line";
    line.style.cssText =
      "margin:18px auto 0;padding:14px 16px 20px;max-width:900px;text-align:center;" +
      "font-size:16px;line-height:1.7;opacity:.95";

    function add(href, text, ev) {
      if (line.childNodes.length) line.appendChild(d.createTextNode(" · "));
      var a = d.createElement("a");
      a.href = href; a.textContent = text; a.style.cssText = css;
      if (ev) a.setAttribute("data-ev", ev);
      line.appendChild(a);
    }
    if (needPrivacy) add("/privacy.html", "개인정보처리방침");
    if (needPartner) add("/network/join.html", "협업 전문가 합류", "partners_from_footer");

    var foot = d.querySelector("footer");
    if (foot) { foot.appendChild(line); }
    else { (d.querySelector("main") || d.body).appendChild(line); }
  }

  /* ============================================================
     ⑤-2 위치 띠 · 지도 도장 · 별점 (2026-09-26)
     - 위치 띠: 모든 페이지 맨 위 「⌂ 홈 › 묶음 › 이 페이지」 + 「인생 변곡점 지도 · 도장 n/6」
     - 도장: 이 브라우저에서 본 나이대(20~70). localStorage 에만 저장, 서버로 보내지 않음
     - 별점: 서로 다른 페이지 2곳 이상 본 방문자에게 한 번. GA4 이벤트(hw_rating)로만 — 이름·연락처·자유 입력 없음
     - 끄기: <body data-crumb="off"> 위치 띠 없음 · <body data-rating="off"> 별점 없음
     ============================================================ */
  var TRAIL_KEY = "hw-trail";
  function trailGet() {
    var t = null;
    try { t = JSON.parse(localStorage.getItem(TRAIL_KEY) || "null"); } catch (e) {}
    if (!t || t.v !== 1) t = { v: 1, pages: [], bands: {}, rated: 0, later: 0, shown: 0 };
    return t;
  }
  function trailSet(t) { try { localStorage.setItem(TRAIL_KEY, JSON.stringify(t)); } catch (e) {} }
  var TRAIL = trailGet();
  (function () {
    var p = normPath(location.pathname);
    if (TRAIL.pages.indexOf(p) < 0) { TRAIL.pages.push(p); if (TRAIL.pages.length > 40) TRAIL.pages.shift(); trailSet(TRAIL); }
  })();
  function stampCount() { var n = 0; for (var k in TRAIL.bands) if (TRAIL.bands[k]) n++; return n; }
  function stamp(band) {
    band = String(band);
    if (!/^[2-7]0$/.test(band) || TRAIL.bands[band]) return;
    TRAIL.bands[band] = 1; trailSet(TRAIL);
    hwTrack("lifemap_stamp", { band: band, stamps: stampCount() });
    var el = $("hw-stamps"); if (el) el.textContent = stampCount() + "/6";
  }
  window.hwStamp = stamp;

  function injectNavStyles() {
    if ($("hw-nav-style")) return;
    var st = d.createElement("style"); st.id = "hw-nav-style";
    st.textContent =
      ".hw-crumb{background:#13161C;color:#F3F0EA;font:16px/1.5 'Pretendard','Malgun Gothic','Apple SD Gothic Neo',sans-serif;border-bottom:2px solid #3A4350;position:relative;z-index:50}" +
      ".hw-crumb *{box-sizing:border-box}" +
      ".hw-crumb-in{max-width:1100px;margin:0 auto;padding:4px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;min-height:52px}" +
      ".hw-crumb ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;flex:1 1 auto;min-width:0}" +
      ".hw-crumb li{display:flex;align-items:center;gap:6px;min-width:0}" +
      ".hw-crumb li+li::before{content:'›';color:#B6BDCA;font-weight:800}" +
      ".hw-crumb a{color:#F3F0EA;text-decoration:none;display:inline-flex;align-items:center;min-height:44px;padding:0 6px;border-radius:8px;font-weight:700}" +
      ".hw-crumb a:hover{text-decoration:underline}" +
      ".hw-crumb a:focus-visible,.hw-rate button:focus-visible,.hw-rate a:focus-visible{outline:3px solid #FFC64D;outline-offset:2px}" +
      ".hw-crumb .hw-home{font-weight:800}" +
      ".hw-crumb [aria-current]{color:#FFE7A8;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:60vw}" +
      ".hw-crumb .hw-map{background:#FFC64D;color:#13161C;padding:0 14px;border-radius:999px;font-weight:800;white-space:nowrap}" +
      ".hw-crumb .hw-map b{background:#13161C;color:#FFC64D;border-radius:999px;padding:1px 8px;margin-left:8px;font-size:14px}" +
      "@media(max-width:480px){.hw-crumb{font-size:15px}.hw-crumb-in{padding:4px 10px;gap:2px 6px}.hw-crumb .hw-map{margin-left:auto;padding:0 10px}.hw-crumb .hw-l{display:none}.hw-crumb a{padding:0 4px}}" +
      ".hw-rate{position:fixed;left:50%;bottom:12px;transform:translateX(-50%);width:min(520px,calc(100vw - 20px));z-index:9999;background:#1C2129;color:#F3F0EA;border:2px solid #FFC64D;border-radius:18px;box-shadow:0 10px 36px rgba(0,0,0,.45);padding:18px 18px 16px;font:17px/1.6 'Pretendard','Malgun Gothic','Apple SD Gothic Neo',sans-serif;animation:hwUp .25s ease-out}" +
      "@keyframes hwUp{from{transform:translate(-50%,24px);opacity:0}to{transform:translate(-50%,0);opacity:1}}" +
      "@media(prefers-reduced-motion:reduce){.hw-rate{animation:none}}" +
      ".hw-rate h2{font-size:19px;margin:0 44px 4px 0;line-height:1.4}" +
      ".hw-rate p{margin:0 0 10px;color:#C9CFD9;font-size:15.5px}" +
      ".hw-rate .x{position:absolute;top:8px;right:8px;width:44px;height:44px;border-radius:12px;border:2px solid #3A4350;background:#232A34;color:#F3F0EA;font-size:20px;cursor:pointer}" +
      ".hw-stars{display:flex;gap:6px;margin:4px 0 12px}" +
      ".hw-stars button{width:52px;height:52px;border-radius:12px;border:2px solid #3A4350;background:#232A34;color:#6B7280;font-size:30px;line-height:1;cursor:pointer}" +
      ".hw-stars button.on{color:#FFC64D;border-color:#FFC64D}" +
      ".hw-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}" +
      ".hw-chips button{min-height:44px;padding:0 14px;border-radius:999px;border:2px solid #3A4350;background:#232A34;color:#F3F0EA;font:inherit;font-size:15.5px;font-weight:700;cursor:pointer}" +
      ".hw-chips button[aria-pressed=true]{background:#54CFA8;color:#0F3B30;border-color:#54CFA8}" +
      ".hw-rate .go{display:flex;flex-wrap:wrap;gap:10px}" +
      ".hw-rate .go button,.hw-rate .go a{min-height:48px;padding:0 20px;border-radius:12px;font:inherit;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;text-decoration:none}" +
      ".hw-rate .send{background:#FFC64D;color:#13161C;border:0}.hw-rate .send[disabled]{opacity:.45;cursor:not-allowed}" +
      ".hw-rate .later{background:none;color:#F3F0EA;border:2px solid #3A4350}" +
      ".hw-rate .badge{display:flex;align-items:center;gap:12px;margin:4px 0 12px}" +
      ".hw-rate .badge span{flex:none;width:56px;height:56px;border-radius:50%;background:#FFC64D;color:#13161C;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:900}" +
      ".hw-rate .map{background:#FFC64D;color:#13161C}";
    d.head.appendChild(st);
  }

  function injectCrumb() {
    if (!d.body || d.body.getAttribute("data-crumb") === "off" || $("hw-crumb")) return;
    injectNavStyles();
    var nav = d.createElement("nav");
    nav.id = "hw-crumb"; nav.className = "hw-crumb"; nav.setAttribute("aria-label", "현재 위치");
    var sec = PAGE_NAME[0], here = PAGE_NAME[1], isHome = normPath(location.pathname) === "/";
    var esc2 = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var html = '<div class="hw-crumb-in"><ol>' +
      (isHome ? '<li><span aria-current="page">⌂ 홈 · 지금 여기</span></li>'
              : '<li><a class="hw-home" href="/" data-ev="crumb_home">⌂ 홈</a></li>' +
                (sec ? '<li><a href="' + sec[1] + '">' + esc2(sec[0]) + '</a></li>' : '') +
                '<li><span aria-current="page">' + esc2(here) + '</span></li>') +
      '</ol><a class="hw-map" href="/lifemap/" data-ev="crumb_map" aria-label="인생 변곡점 지도 — 본 나이대 도장 ' + stampCount() + '개 / 6개">🗺 <span class="hw-l">변곡점 </span>지도<b id="hw-stamps">' + stampCount() + '/6</b></a></div>';
    nav.innerHTML = html;
    var skip = d.querySelector("a.skip, .skip-link");
    if (skip && skip.parentNode === d.body) d.body.insertBefore(nav, skip.nextSibling);
    else d.body.insertBefore(nav, d.body.firstChild);
    nav.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-ev]");
      if (a) hwTrack(a.getAttribute("data-ev"), { stamps: stampCount() });
    });
    // 나이대 도장: 이 페이지가 나이대를 보여 주면(body 또는 [data-lifemap-band]) 찍는다
    function readBand() {
      var el = d.querySelector("[data-lifemap-band]");
      var b = el ? el.getAttribute("data-lifemap-band") : null;
      if (!b && /^\/lifemap\//.test(location.pathname)) b = d.body.getAttribute("data-band");
      if (b) stamp(b);
    }
    readBand();
    try {
      new MutationObserver(readBand).observe(d.body, { attributes: true, attributeFilter: ["data-band", "data-lifemap-band"], subtree: true });
    } catch (e) {}
  }

  var RATE_SKIP = /^\/(consult|booking|privacy|privacy-2026-09-22|book)\.html$|^\/network\/(connect|join)\.html$|^\/retirement\/(detail|intake)\.html$/;
  var RATE_CHIPS = ["내 나이에 할 일", "계산해 보기", "카툰 이야기", "기한·절차 안내", "아직 잘 모르겠어요"];
  function maybeRate() {
    if (!d.body || d.body.getAttribute("data-rating") === "off") return;
    var p = normPath(location.pathname);
    if (RATE_SKIP.test(p)) return;
    if (TRAIL.pages.length < 2 || TRAIL.rated) return;
    if (TRAIL.later && Date.now() - TRAIL.later < 14 * 864e5) return;
    var done = false;
    function fire() {
      if (done) return;
      var a = d.activeElement;
      if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { setTimeout(fire, 8000); return; }  // 입력 중에는 끼어들지 않음
      done = true; window.removeEventListener("scroll", onScroll); showRate();
    }
    function onScroll() {
      var h = d.documentElement; if ((h.scrollTop + innerHeight) / h.scrollHeight > 0.6) fire();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    setTimeout(fire, 20000);
  }
  function showRate() {
    if ($("hw-rate")) return;
    injectNavStyles();
    TRAIL.shown = (TRAIL.shown || 0) + 1; trailSet(TRAIL);
    var box = d.createElement("section");
    box.id = "hw-rate"; box.className = "hw-rate";
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "false"); box.setAttribute("aria-labelledby", "hw-rate-h");
    var stars = "", chips = "";
    for (var i = 1; i <= 5; i++) stars += '<button type="button" data-s="' + i + '" aria-label="별 ' + i + '개" aria-pressed="false">★</button>';
    RATE_CHIPS.forEach(function (c) { chips += '<button type="button" aria-pressed="false">' + c + '</button>'; });
    box.innerHTML =
      '<button type="button" class="x" aria-label="닫기">✕</button>' +
      '<h2 id="hw-rate-h">여기까지 ' + TRAIL.pages.length + '곳을 둘러보셨어요. 도움이 됐나요?</h2>' +
      '<p>별 하나만 눌러도 됩니다. 이름·연락처는 받지 않습니다.</p>' +
      '<div class="hw-stars" role="group" aria-label="별점">' + stars + '</div>' +
      '<p style="margin-bottom:6px">무엇이 도움이 됐나요? (여러 개 가능, 선택)</p>' +
      '<div class="hw-chips" role="group" aria-label="도움이 된 것">' + chips + '</div>' +
      '<div class="go"><button type="button" class="send" disabled>보내기</button><button type="button" class="later">다음에</button></div>';
    d.body.appendChild(box);
    hwTrack("hw_rating_view", { pages: TRAIL.pages.length, stamps: stampCount() });
    var score = 0;
    var sb = box.querySelectorAll(".hw-stars button"), send = box.querySelector(".send");
    Array.prototype.forEach.call(sb, function (b) {
      b.addEventListener("click", function () {
        score = +b.getAttribute("data-s");
        Array.prototype.forEach.call(sb, function (x) { var on = +x.getAttribute("data-s") <= score; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(+x.getAttribute("data-s") === score)); });
        send.disabled = false;
      });
    });
    Array.prototype.forEach.call(box.querySelectorAll(".hw-chips button"), function (b) {
      b.addEventListener("click", function () { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); });
    });
    function close(later) {
      if (later) { TRAIL.later = Date.now(); trailSet(TRAIL); hwTrack("hw_rating_later", { pages: TRAIL.pages.length }); }
      box.remove();
    }
    box.querySelector(".x").addEventListener("click", function () { close(true); });
    box.querySelector(".later").addEventListener("click", function () { close(true); });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
    send.addEventListener("click", function () {
      if (!score) return;
      var picked = Array.prototype.filter.call(box.querySelectorAll(".hw-chips button"), function (b) { return b.getAttribute("aria-pressed") === "true"; })
        .map(function (b) { return b.textContent; }).join(",");
      hwTrack("hw_rating", { stars: score, helpful: picked || "(없음)", pages: TRAIL.pages.length, stamps: stampCount() });
      TRAIL.rated = Date.now(); trailSet(TRAIL);
      var left = 6 - stampCount();
      box.innerHTML =
        '<button type="button" class="x" aria-label="닫기">✕</button>' +
        '<div class="badge"><span aria-hidden="true">★</span><h2 id="hw-rate-h" tabindex="-1" style="margin:0">고맙습니다 — 「길잡이」 배지를 드렸어요</h2></div>' +
        '<p>변곡점 지도 도장 <strong style="color:#FFC64D">' + stampCount() + '/6</strong>' +
        (left > 0 ? ' · 아직 보지 않은 나이대가 ' + left + '곳 있어요.' : ' · 모든 나이대를 둘러보셨어요.') + '</p>' +
        '<div class="go"><a class="map" href="/lifemap/">변곡점 지도 이어 보기</a><button type="button" class="later">닫기</button></div>';
      box.querySelector(".x").addEventListener("click", function () { box.remove(); });
      box.querySelector(".later").addEventListener("click", function () { box.remove(); });
      try { $("hw-rate-h").focus(); } catch (e) {}
    });
  }


  /* ============================================================
     ⑦ 챗봇 런처 (2026-09-28) — 우하단 「물어보기」 떠 있는 버튼
     · 좌하단은 #hw-lobby-return 자리. 시즌 카드(10.02 종료)가 뜬 동안은 카드 아래(z 53<55)
     · 끄기: <body data-chat="off"> · chat.html 자신에는 넣지 않음
     · GA4: chat_launcher_view / chat_launcher_click (src=launcher 로 chat.html 에 전달)
     ============================================================ */
  function injectChatLauncher() {
    if (!d.body || d.body.getAttribute("data-chat") === "off") return;
    if (/\/chat(\.html?)?$/i.test(location.pathname)) return;
    if ($("hw-chat-launcher")) return;
    var st = d.createElement("style");
    st.id = "hw-chat-launcher-style";
    st.textContent = [
      "#hw-chat-launcher{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:53;",
      "display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 18px 0 14px;border-radius:999px;",
      "background:#0C5C48;color:#fff;font:inherit;font-size:16px;font-weight:800;text-decoration:none;",
      "box-shadow:0 6px 20px rgba(0,0,0,.22);border:2px solid #0C5C48;line-height:1}",
      "#hw-chat-launcher:hover{background:#094536;border-color:#094536}",
      "#hw-chat-launcher:focus-visible{outline:3px solid #FFC64D;outline-offset:2px}",
      "#hw-chat-launcher .ic{width:22px;height:22px;display:inline-block}",
      "html[data-theme='dark'] #hw-chat-launcher{background:#54CFA8;border-color:#54CFA8;color:#14161B}",
      "@media (prefers-color-scheme:dark){:root:not([data-theme='light']) #hw-chat-launcher{background:#54CFA8;border-color:#54CFA8;color:#14161B}}",
      "@media (max-width:480px){#hw-chat-launcher{padding:0 14px 0 12px;font-size:15px}}",
      "@media (max-width:360px){#hw-chat-launcher{bottom:calc(76px + env(safe-area-inset-bottom))}}",
      "@media (max-height:480px),print{#hw-chat-launcher{display:none}}"
    ].join("");
    d.head.appendChild(st);
    var a = d.createElement("a");
    a.id = "hw-chat-launcher";
    a.href = "/chat.html?src=launcher";
    a.setAttribute("aria-label", "이름 없이 물어보기 — 상황 정리 안내 열기");
    a.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg><span>물어보기</span>';
    a.addEventListener("click", function () { hwTrack("chat_launcher_click", {}); });
    d.body.appendChild(a);
    hwTrack("chat_launcher_view", {}, true);
  }
  /* ============================================================
     ⑥ 실행
     ============================================================ */
  /* ============================================================
     ⑤-3 공지 띠 (HW_CONFIG.ANNOUNCE) — 시즌 띠와 같은 모양(.hws-bar)을 재사용
     ============================================================ */
  function injectAnnounce() {
    var A = HW_CONFIG.ANNOUNCE;
    if (!A || !d.body || d.body.getAttribute("data-announce") === "off" || $("hw-announce")) return;
    var now = seasonNow();
    if (now < Date.parse(A.startAt) || now > Date.parse(A.endAt)) return;
    var target = (A.href || "").split("?")[0].replace(/\.html?$/i, "").replace(/\/$/, "");
    if (location.pathname.replace(/\.html?$/i, "").replace(/\/$/, "") === target) return;   // 안내 대상 페이지 자신에는 넣지 않음
    var key = "hw_announce_" + A.id;
    try { if (sessionStorage.getItem(key) === "1") return; } catch (e) {}
    injectSeasonStyles();
    var bar = d.createElement("div");
    bar.id = "hw-announce"; bar.className = "hws-bar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "공지");
    bar.setAttribute("data-hws-scheme", pageIsDark() ? "dark" : "light");
    bar.innerHTML =
      '<div class="hws-bar-in">' +
        '<a class="hws-bar-link" href="' + A.href + '">' +
          '<span class="hws-chip">' + A.chip + '</span>' +
          '<span class="hws-bar-txt">' + A.text + ' <span aria-hidden="true">→</span></span>' +
        '</a>' +
        '<button type="button" class="hws-x" aria-label="공지 닫기"><span aria-hidden="true">✕</span></button>' +
      '</div>';
    var crumb = $("hw-crumb");
    if (crumb && crumb.parentNode) crumb.parentNode.insertBefore(bar, crumb.nextSibling);
    else {
      var first = d.body.firstElementChild;
      if (first && first.matches("a.skip, a.skip-link, a[href='#main']")) first = first.nextElementSibling;
      d.body.insertBefore(bar, first);
    }
    bar.querySelector(".hws-bar-link").addEventListener("click", function () { hwTrack("announce_click", { id: A.id }); });
    bar.querySelector(".hws-x").addEventListener("click", function () {
      var next = nextFocusableAfter(bar);
      try { sessionStorage.setItem(key, "1"); } catch (e) {}
      hwTrack("announce_close", { id: A.id });
      bar.remove();
      if (next) next.focus({ preventScroll: true });
    });
    hwTrack("announce_view", { id: A.id }, true);
  }

  /* ── 길잡이 돌아가기 (2026-09-28) ─────────────────────────────
   * 홈(/) 이외의 모든 페이지 하단 왼쪽에 "길잡이로 돌아가기" 버튼을 띄우고,
   * 현재 페이지가 어느 문(door)에 속하는지 기록해 홈 길잡이에 "보고 오셨어요"로 표시한다.
   * 저장: localStorage hw_lobby_seen (문 id 배열). 홈의 #lobby 스크립트와 같은 키.
   */
  var LOBBY_DOORS = [
    [/^\/(inheritdebt|natural-death)\.html$/, "deadline"],
    [/^\/lifemap\//, "lifemap"],
    [/^\/case\//, "situations"],
    [/^\/(calculator|car-accident|industrial-accident|fire-accident|disability-trust|insurance-two-faces)\.html$|^\/(retirement|gift|tools)\//, "tools"],
    [/^\/ceo-diagnosis\.html$|^\/ceo\//, "ceo"],
    [/^\/(book|consult|booking|about)\.html$|^\/network\//, "room"]
  ];
  function lobbyDoorFor(path) {
    for (var i = 0; i < LOBBY_DOORS.length; i++) { if (LOBBY_DOORS[i][0].test(path)) return LOBBY_DOORS[i][1]; }
    return null;
  }
  function injectLobbyReturn() {
    var path = normPath(location.pathname);
    if (path === "/" || path === "/index.html") return;
    var door = lobbyDoorFor(path);
    if (door) {
      try {
        var s = JSON.parse(localStorage.getItem("hw_lobby_seen") || "[]");
        if (s.indexOf(door) < 0) { s.push(door); localStorage.setItem("hw_lobby_seen", JSON.stringify(s)); }
      } catch (e) {}
    }
    if (d.getElementById("hw-lobby-return")) return;
    var st = d.createElement("style");
    st.textContent =
      "#hw-lobby-return{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:50;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 18px 0 14px;border-radius:999px;background:#152033;color:#F5F7FA;border:1px solid #E9C46A;font:700 16px/1 'Pretendard','Malgun Gothic','Apple SD Gothic Neo',sans-serif;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.35)}" +
      "#hw-lobby-return:hover{background:#1C2A42;color:#F5F7FA}" +
      "#hw-lobby-return:focus-visible{outline:3px solid #E9C46A;outline-offset:3px}" +
      "#hw-lobby-return svg{width:20px;height:20px;flex:none}" +
      "@media print{#hw-lobby-return{display:none}}";
    d.head.appendChild(st);
    var a = d.createElement("a");
    a.id = "hw-lobby-return"; a.href = "/";  /* v2 홈(2026-10-12): 길잡이 섹션 없음 → 홈 맨 위로 */
    a.setAttribute("aria-label", "처음 화면으로 돌아가기");
    a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#E9C46A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg><span>처음 화면으로</span>';
    a.addEventListener("click", function () { hwTrack("lobby_return", { door: door || "none" }); });
    d.body.appendChild(a);
  }

  /* 10-12 묻기 경로 일원화 — 기록이 남지 않던 출구를 「물어보기」(1차 창구, 리드에 src·page 기록)로 모은다.
     ① 메일 앱만 여는 문의 버튼(mailto:itart@… ?subject=) → /chat.html?src=mail&topic=제목
     ② 전문가 연결 요청(/network/connect.html?…) → /chat.html?src=…&group=…&field=…&ev=… (쿼리 그대로 이어 붙임)
     · 화면에 이메일 주소만 적힌 연락처 링크(제목 없는 mailto)는 그대로 둔다.
     · 끄기: <body data-askroute="off">. chat.html·connect.html 자신에서는 동작하지 않음. GA4: ask_reroute */
  function askRouteFor(a) {
    var href = a.getAttribute("href") || "";
    var m = /^mailto:itart@finitart\.com\?(?:.*&)?subject=([^&]+)/i.exec(href);
    if (m) {
      var topic = ""; try { topic = decodeURIComponent(m[1]); } catch (e) { topic = m[1]; }
      return { to: "/chat.html?src=mail&topic=" + encodeURIComponent(topic.slice(0, 80)) + "&from=" + encodeURIComponent(normPath(location.pathname)), kind: "mail" };
    }
    var c = /(?:^|\/)network\/connect\.html(\?[^#]*)?/.exec(href);
    if (c) {
      var q = (c[1] || "").replace(/^\?/, "");
      if (!/(^|&)src=/.test(q)) q = "src=connect" + (q ? "&" + q : "");
      return { to: "/chat.html?" + q + "&from=" + encodeURIComponent(normPath(location.pathname)), kind: "connect" };
    }
    return null;
  }
  function injectAskRoute() {
    if (!d.body || d.body.getAttribute("data-askroute") === "off") return;
    var p = normPath(location.pathname);
    if (p === "/chat.html" || p === "/network/connect.html") return;
    // 정적 링크: 주소와 문구를 미리 바꿔 둔다 (마우스를 올렸을 때 보이는 주소도 맞게)
    Array.prototype.forEach.call(d.querySelectorAll('a[href^="mailto:itart@finitart.com?"], a[href*="network/connect.html"]'), function (a) {
      var r = askRouteFor(a); if (!r) return;
      a.setAttribute("data-askroute", r.kind);
      a.setAttribute("href", r.to);
      if (r.kind === "mail" && /메일로\s*묻기/.test(a.textContent)) a.textContent = a.textContent.replace(/메일로\s*묻기/, "바로 묻기");
    });
    // 나중에 그려지는 링크(협업 네트워크 카드 등)까지: 클릭 순간에 바꿔 보낸다
    d.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
      if (!a) return;
      var kind = a.getAttribute("data-askroute"), r = kind ? null : askRouteFor(a);
      if (r) { ev.preventDefault(); kind = r.kind; }
      if (!kind) return;
      hwTrack("ask_reroute", { kind: kind });
      if (r) location.href = r.to;
    }, true);
  }

  /* 2026-10-12 v2 공통 머리글·바닥글 — 홈과 같은 메뉴·로고·바닥글을 모든 안쪽 페이지에 씌운다.
     · 홈(header.top 안 nav.main)과 body[data-shell="off"] 는 건너뜀
     · 옛 메뉴 줄(상황별 도구·소통공간·무료 상담 등 v1 메뉴)은 숨기고, 제목(h1)이 든 머리글은 남기되 로고만 숨김
     · 문제가 생기면 boot() 의 injectV2Shell 한 줄만 지우면 원래대로 돌아감 */
  var V2_MENU = [["/lifemap/", "인생 변곡점", /^\/lifemap\//], ["/check/", "우리 집 진단", /^\/check\//],
                 ["/calculator.html", "계산기", /^\/(calculator|inheritdebt|gift\/|retirement\/)/], ["/chat.html", "바로 묻기", /^\/chat\.html/]];
  var V2_ADDR = { ansan: "경기 안산시 단원구 정왕천동로30번길 2(성곡동, 4바 858호 2층)", gimpo: "경기 김포시 북변동 382-5 3층", seoul: "서울 강남구 논현로106길 6 봉산빌딩 4층" };
  var V2_HIDE = "header.top, header.nav, header.hw-nav, header.gf-head, header.nw-head, body > div.top";
  function injectV2Styles() {
    if ($("hw2-style")) return;
    var st = d.createElement("style"); st.id = "hw2-style";
    st.textContent =
      ".hw2-bar,.hw2-foot{--s:#FFFFFF;--s2:#F3EEE5;--k:#1B1B1B;--k2:#4A453D;--ln:#E2D8C8;--nv:#173863;--am:#F9A825;font-family:'Pretendard Variable','Pretendard','Malgun Gothic','Apple SD Gothic Neo',sans-serif;word-break:keep-all}" +
      ".hw2-bar[data-s=dark],.hw2-foot[data-s=dark]{--s:#111827;--s2:#0B1220;--k:#F3F0EA;--k2:#C9CFD9;--ln:#2A3446;--nv:#9CC1FF}" +
      ".hw2-bar *,.hw2-foot *{box-sizing:border-box}" +
      ".hw2-bar{position:sticky;top:0;z-index:60;background:var(--s);border-bottom:1px solid var(--ln);color:var(--k)}" +
      ".hw2-in{max-width:1100px;margin:0 auto;padding:6px 16px;display:flex;align-items:center;gap:8px 16px;flex-wrap:wrap;min-height:60px}" +
      ".hw2-logo{display:inline-flex;align-items:center;min-height:44px;text-decoration:none;color:var(--k)}" +
      ".hw2-grp{font-size:14px;font-weight:600;color:var(--k2);margin-right:8px;white-space:nowrap}" +
      ".hw2-logo img{height:30px;width:auto;display:block}.hw2-logo sup{font-size:11px;margin-left:2px;color:var(--k2)}" +
      ".hw2-bar[data-s=dark] .hw2-l1,.hw2-bar:not([data-s=dark]) .hw2-l2{display:none}" +
      ".hw2-menu{display:flex;gap:4px;flex-wrap:wrap;margin-left:auto}" +
      ".hw2-menu a{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border-radius:10px;color:var(--k);text-decoration:none;font-weight:700;font-size:16.5px}" +
      ".hw2-menu a:hover{background:var(--s2)}" +
      ".hw2-menu a[aria-current]{background:var(--nv);color:var(--s)}" +
      ".hw2-tel{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:999px;background:var(--am);color:#1B1B1B;font-weight:800;text-decoration:none;font-size:15.5px;white-space:nowrap}" +
      ".hw2-theme{width:44px;height:44px;border-radius:10px;border:1px solid var(--ln);background:var(--s);color:var(--k);font-size:18px;cursor:pointer}" +
      ".hw2-bar a:focus-visible,.hw2-bar button:focus-visible,.hw2-foot a:focus-visible{outline:3px solid var(--am);outline-offset:2px}" +
      "@media(max-width:720px){.hw2-in{padding:4px 10px;gap:2px 8px}.hw2-menu{order:3;width:100%;margin:0;flex-wrap:nowrap;overflow-x:auto;-webkit-overflow-scrolling:touch}.hw2-menu a{white-space:nowrap;padding:0 10px;font-size:16px}.hw2-tools{margin-left:auto}}" +
      ".hw2-tools{display:flex;gap:8px;align-items:center}" +
      ".hw2-foot{background:var(--s);border-top:1px solid var(--ln);color:var(--k2);font-size:15.5px;line-height:1.7;margin-top:40px}" +
      ".hw2-foot .hw2-fin{max-width:1100px;margin:0 auto;padding:28px 16px 96px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px 32px}" +
      ".hw2-foot h4{margin:0 0 6px;color:var(--k);font-size:16.5px}.hw2-foot ul{list-style:none;margin:0;padding:0}.hw2-foot p{margin:0 0 4px}" +
      ".hw2-foot a{color:var(--nv);font-weight:700}.hw2-foot .hw2-law{grid-column:1/-1;border-top:1px solid var(--ln);padding-top:14px;font-size:14.5px}" +
      ".hw-crumb{background:#F3EEE5!important;color:#1B1B1B!important;border-bottom:1px solid #E2D8C8!important}" +
      ".hw-crumb a{color:#173863!important}.hw-crumb li+li::before{color:#8C7F69!important}.hw-crumb [aria-current]{color:#1B1B1B!important}" +
      ".hw-crumb .hw-map{background:#F9A825!important;color:#1B1B1B!important}.hw-crumb .hw-map b{background:#1B1B1B!important;color:#F9A825!important}" +
      ".hw-crumb-in{min-height:44px!important}" +
      "html[data-hw2-dark] .hw-crumb{background:#0B1220!important;color:#F3F0EA!important;border-bottom-color:#2A3446!important}" +
      "html[data-hw2-dark] .hw-crumb a{color:#9CC1FF!important}html[data-hw2-dark] .hw-crumb [aria-current]{color:#F3F0EA!important}" +
      "html[data-hw2] " + V2_HIDE.split(", ").join(",html[data-hw2] ") + "{display:none!important}" +
      "html[data-hw2] .hw2-oldlogo{display:none!important}" +
      "html[data-hw2] .hw2-oldfoot,html[data-hw2] .hw-lawbase{display:none!important}" +
      "footer.hw2-foot{background:var(--s)!important;color:var(--k2)!important;text-align:left!important;padding:0!important;margin:40px 0 0!important;border:0!important;border-top:1px solid var(--ln)!important;font-size:15.5px!important;line-height:1.7!important;max-width:none!important;width:auto!important}" +
      "footer.hw2-foot h4{color:var(--k)!important;text-align:left!important}footer.hw2-foot p,footer.hw2-foot li{color:var(--k2)!important;text-align:left!important;font-size:inherit!important}footer.hw2-foot a{color:var(--nv)!important;font-weight:700!important;text-decoration:underline!important}footer.hw2-foot strong{color:var(--k)!important}" +
      ".hw2-foot .hw2-note{grid-column:1/-1;border-top:1px solid var(--ln);padding-top:14px}.hw2-foot .hw2-note li{margin-bottom:4px}" +
      ".hw2-foot .hw2-law p{margin:0 0 6px}.hw2-foot .hw2-law strong{color:var(--k)}" +
      "html[data-hw2] button,html[data-hw2] input,html[data-hw2] select,html[data-hw2] textarea{font-family:inherit}" +
      "@media print{.hw2-bar,.hw2-foot{display:none!important}}";
    d.head.appendChild(st);
  }
  /* 2026-10-12 v2 본문 글꼴 통일 — 페이지마다 다르던 맑은 고딕·Noto Sans KR 을 홈과 같은 Pretendard 로 바꾼다.
     · 페이지 안 <style> 규칙 중 고딕 계열 글꼴만 바꾸고, 명조(Serif)·아이콘 글꼴은 그대로 둔다 */
  var V2_FONT = "'Pretendard Variable', Pretendard, -apple-system, BlinkMacSystemFont, 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
  function unifyV2Fonts() {
    if (!d.querySelector('link[href*="pretendard"]')) {
      var ln = d.createElement("link"); ln.rel = "stylesheet";
      ln.href = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";
      d.head.appendChild(ln);
    }
    var SANS = /malgun|맑은|noto sans kr|apple sd gothic|system-ui|-apple-system|sans-serif/i, KEEP = /serif'?"?\s*(,|$)|tabler|icon|mono/i;
    function walk(rules) {
      for (var i = 0; i < rules.length; i++) {
        var r = rules[i];
        if (r.cssRules && !r.style) { walk(r.cssRules); continue; }
        if (!r.style) continue;
        var ff = r.style.getPropertyValue("font-family");
        if (ff && SANS.test(ff) && !/pretendard/i.test(ff) && !/(^|,)\s*['"]?[^,]*serif kr/i.test(ff) && !/tabler|icon|mono/i.test(ff)) {
          r.style.setProperty("font-family", V2_FONT, r.style.getPropertyPriority("font-family"));
        }
        var fs = r.style.getPropertyValue("font");
        if (fs && SANS.test(fs) && !/pretendard/i.test(fs) && !/serif kr/i.test(fs)) {
          r.style.setProperty("font-family", V2_FONT);
        }
      }
    }
    Array.prototype.forEach.call(d.styleSheets, function (s) {
      if (s.href && s.href.indexOf(location.origin) !== 0) return;
      try { walk(s.cssRules); } catch (e) {}
    });
  }

  function injectV2Shell() {
    if (!d.body || d.body.getAttribute("data-shell") === "off" || $("hw2-bar")) return;
    if (d.querySelector("header.top nav.main")) return;                       // 홈 v3 — 이미 v2 머리글
    var path = normPath(location.pathname);
    injectV2Styles();
    d.documentElement.setAttribute("data-hw2", "");
    try { unifyV2Fonts(); } catch (e) {}
    // 제목이 든 머리글·옛 메뉴 줄 안의 로고는 숨김 (머리글 자체는 남김)
    Array.prototype.forEach.call(d.querySelectorAll("header .logo-mark, body > nav .logo-mark, .wrap > nav .logo-mark"), function (lm) {
      var a = lm.closest("a") || lm;
      if (a.closest(V2_HIDE)) return;
      a.classList.add("hw2-oldlogo");
      var nx = a.nextSibling;                                                // 「 · 대표로 산다는 것」 앞의 가운뎃점 정리
      if (nx && nx.nodeType === 3) nx.nodeValue = nx.nodeValue.replace(/^\s*[·|]\s*/, "");
    });
    Array.prototype.forEach.call(d.querySelectorAll("header .brand, header a.logo"), function (b) {   // 글자만 있는 「HeirWise™」 상표 줄
      if (/^HeirWise\s*™?$/.test((b.textContent || "").trim())) b.classList.add("hw2-oldlogo");
    });
    var oldTheme = $("themeBtn");
    var menu = V2_MENU.map(function (m) {
      return '<a href="' + m[0] + '?src=nav"' + (m[2].test(path) ? ' aria-current="page"' : "") + ">" + m[1] + "</a>";
    }).join("");
    var bar = d.createElement("header");
    bar.id = "hw2-bar"; bar.className = "hw2-bar";
    bar.innerHTML = '<div class="hw2-in">' +
      '<a class="hw2-logo" href="/" aria-label="SynItArt · HeirWise 처음 화면"><span class="hw2-grp">SynItArt ·</span><img class="hw2-l1" src="/img/brand/heirwise-logo-h.svg" alt="HeirWise"><img class="hw2-l2" src="/img/brand/heirwise-logo-h-dark.svg" alt="HeirWise"><sup>™</sup></a>' +
      '<nav class="hw2-menu" aria-label="주 메뉴">' + menu + "</nav>" +
      '<span class="hw2-tools">' + (oldTheme ? '<button class="hw2-theme" type="button" aria-label="밝은 화면과 어두운 화면 전환">◐</button>' : "") +
      '<a class="hw2-tel" href="tel:01020885383">전화 상담</a></span></div>';
    var crumb = $("hw-crumb"), skip = d.querySelector("a.skip, .skip-link");
    if (crumb && crumb.parentNode === d.body) d.body.insertBefore(bar, crumb);
    else if (skip && skip.parentNode === d.body) d.body.insertBefore(bar, skip.nextSibling);
    else d.body.insertBefore(bar, d.body.firstChild);
    if (oldTheme) bar.querySelector(".hw2-theme").addEventListener("click", function () { oldTheme.click(); });
    bar.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a");
      if (a) hwTrack("nav2_click", { to: a.getAttribute("href") });
    });

    /* 바닥글 하나로 통일 (2026-10-12) — 옛 바닥글은 숨기고, 그 페이지에만 필요한 안내문(등록번호·재구성 안내 등)은 「이 페이지 안내」로 옮김 */
    var NOTE_KEY = /(추정|자문|판단|권유|등록번호|재구성|참고용|상담|동의|경력|달라|연결)/;
    var NOTE_DROP = /(☎|✉|@|010-|사무소|정왕천동로|finitart\.com|©|HeirWise_Syn|정확한 세액은 세무전문가|일반적인 정보 제공|특정 사안에 대한 법률·세무 자문|금융상품 안내는 별도 동의 후 소속 금융회사|적용 법령 기준일|모든 권리|상담 신청|전문가 소개|(^|\s)홈(\s|$))/;
    var notes = [];
    Array.prototype.forEach.call(d.querySelectorAll("footer"), function (f) {
      if (f.classList.contains("hw2-foot")) return;
      String(f.innerText || f.textContent || "").replace(/([.다])\s+(?=[가-힣A-Z(「])/g, "$1\n").split(/\n+/).forEach(function (t) {
        t = t.replace(/\s+/g, " ").trim();
        if (t.length < 12 || !NOTE_KEY.test(t) || NOTE_DROP.test(t)) return;
        if (notes.indexOf(t) < 0) notes.push(t);
      });
      f.classList.add("hw2-oldfoot");
    });
    var esc3 = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    var foot = d.createElement("footer");
    foot.className = "hw2-foot"; foot.setAttribute("aria-label", "HeirWise 안내");
    foot.innerHTML = '<div class="hw2-fin">' +
      "<div><h4><span style=\"color:var(--k2);font-weight:600\">SynItArt ·</span> HeirWise</h4><p>상속 · 증여 · 재무설계 안내 · 운영 FinitArt · 대표 신대식 (申大湜, Syn Dae Sik)</p><p>www.finitart.com · itart@finitart.com · 010-2088-5383</p></div>" +
      "<div><h4>사무소</h4><ul><li>안산 · " + V2_ADDR.ansan + "</li><li>김포 · " + V2_ADDR.gimpo + "</li><li>서울 · " + V2_ADDR.seoul + "</li></ul></div>" +
      '<div><h4>둘러보기</h4><ul><li><a href="/lifemap/">인생 변곡점 지도</a></li><li><a href="/check/?src=foot">우리 집 준비도 진단</a></li><li><a href="/chat.html?src=foot">바로 묻기</a></li><li><a href="/network/join.html?src=foot">협업 전문가 합류</a></li><li><a href="/app/?src=foot">휴대폰 홈 화면에 추가</a></li><li><a href="/privacy.html">개인정보처리방침</a></li></ul></div>' +
      (notes.length ? '<div class="hw2-note"><h4>이 페이지 안내</h4><ul>' + notes.map(function (t) { return "<li>" + esc3(t) + "</li>"; }).join("") + "</ul></div>" : "") +
      '<div class="hw2-law"><p><strong>적용 법령 기준일</strong> — 상속세 및 증여세법 법률 제22150호(2027.1.1) · 민법(2026.3.17 시행)</p>' +
      "<p>이 사이트의 계산·진단은 간이 추정과 일반적인 안내이며 특정 사안에 대한 법률·세무 자문이 아닙니다. 정확한 세액은 세무전문가, 법률 판단은 변호사 상담이 필요합니다. 금융상품 안내는 별도 동의 후 소속 금융회사의 절차에 따릅니다.</p>" +
      "<p>자격으로 판단하고, AI로 끝까지 챙깁니다. · AI·데이터 실무교육 3,603시간</p>" +
      "<p>© 2026 FinitArt (SynItArt 그룹) · HeirWise_Syn Dae Sik (申大湜). HeirWise™는 상표 출원 중입니다.</p></div></div>";
    d.body.appendChild(foot);
    function scheme() {
      var dark = pageIsDark();
      bar.setAttribute("data-s", dark ? "dark" : "light");
      if (foot) foot.setAttribute("data-s", dark ? "dark" : "light");
      if (dark) d.documentElement.setAttribute("data-hw2-dark", ""); else d.documentElement.removeAttribute("data-hw2-dark");
    }
    scheme();
    try { new MutationObserver(scheme).observe(d.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] }); } catch (e) {}
    try { new MutationObserver(scheme).observe(d.body, { attributes: true, attributeFilter: ["data-theme", "class"] }); } catch (e) {}
    if (window.matchMedia) { var mq = window.matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", scheme); }
  }

  /* ============================================================
     웹앱(PWA) — 2026.10.28 · 1단계
     서비스 워커 등록 + 앱으로 연 방문 계측. 화면에는 아무것도 띄우지 않습니다.
     ============================================================ */
  function initPWA() {
    var standalone = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
    if (standalone) {
      var k = "hw-pwa-open";
      var seen = false;
      try { seen = sessionStorage.getItem(k) === "1"; sessionStorage.setItem(k, "1"); } catch (e) {}
      if (!seen) hwTrack("pwa_open", { pwa_mode: "standalone" }, true);
    }
    window.addEventListener("appinstalled", function () { hwTrack("pwa_installed", {}, true); });
    if (!("serviceWorker" in navigator)) return;
    var secure = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
    if (!secure) return;
    function reg() {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function (e) { if (HW_CONFIG.DEBUG) console.error(e); });
    }
    if (d.readyState === "complete") reg(); else window.addEventListener("load", reg);
  }

  function boot() {
    try { injectAskRoute(); } catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { injectLawUI(); }    catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { unifyLeadForm(); }  catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { injectSeason(); }   catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { injectPrivacyLink(); } catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { injectCrumb(); }   catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { injectV2Shell(); } catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { injectAnnounce(); } catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { injectLobbyReturn(); } catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { injectChatLauncher(); } catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { maybeRate(); }     catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
    try { initPWA(); }       catch (e) { if (HW_CONFIG.DEBUG) console.error(e); }
  }

  if (d.readyState === "loading") {
    d.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

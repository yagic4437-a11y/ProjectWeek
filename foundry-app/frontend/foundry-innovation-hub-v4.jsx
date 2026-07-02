import React, { useState, useEffect, useRef, useMemo, createContext, useContext } from "react";
import {
  MessageSquare, LayoutGrid, ShieldCheck, Send, Flame, ArrowUp, ArrowRight,
  ChevronRight, ChevronDown, Search, List, Sparkles, Target, Zap, Check, X,
  Plus, Lightbulb, TrendingUp, Users, Lock, Factory, Landmark, UserPlus,
  Headphones, MessageCircle, AlertTriangle, CircleDot, Layers, DollarSign,
  ClipboardCheck, Split, CornerDownRight, Sun, Moon, Globe, Bell
} from "lucide-react";

/* ------------------------------------------------------------------ *
 *  FOUNDRY — AI Innovation Hub  (mock-backend single-file app)
 * ------------------------------------------------------------------ */

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

:root{
  --canvas:#EEF1F7; --surface:#FFFFFF; --surface-2:#F7F8FC; --surface-3:#EDEFF6;
  --ink:#141A2E; --ink-soft:#4A5169; --ink-faint:#8B92A8; --line:#E1E5EF; --line-soft:#EDF0F6;
  --brand:#5B4FE9; --brand-deep:#3E34B8; --brand-tint:#ECEAFD; --brand-glow:rgba(91,79,233,.25);
  --heat:#F2681C; --heat-2:#FF9D2E; --heat-deep:#C9530E; --heat-tint:#FFF0E2;
  --aligned:#0FA97F; --aligned-tint:#E1F5EE; --declined:#E5484D; --declined-tint:#FCE9EA;
  --font-d:'Space Grotesk',ui-sans-serif,system-ui,'Segoe UI',sans-serif;
  --font-b:'Inter',ui-sans-serif,system-ui,'Segoe UI',sans-serif;
  --font-m:'IBM Plex Mono',ui-monospace,Menlo,Consolas,monospace;
}
*{box-sizing:border-box;}
.fdy{font-family:var(--font-b);color:var(--ink);background:var(--canvas);min-height:100vh;
  -webkit-font-smoothing:antialiased;line-height:1.5;}
.fdy button{font-family:inherit;cursor:pointer;border:none;background:none;color:inherit;}
.fdy h1,.fdy h2,.fdy h3,.fdy h4{font-family:var(--font-d);margin:0;line-height:1.15;letter-spacing:-.01em;}
.mono{font-family:var(--font-m);font-variant-numeric:tabular-nums;}

/* ---- Top nav ---- */
.nav{position:sticky;top:0;z-index:40;background:var(--ink);color:#fff;
  padding:0 clamp(16px,4vw,40px);height:62px;display:flex;align-items:center;gap:28px;}
.brand{display:flex;align-items:center;gap:11px;user-select:none;}
.brand-mark{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;position:relative;
  background:linear-gradient(150deg,var(--heat-2),var(--heat-deep));box-shadow:0 0 16px rgba(242,104,28,.5);}
.brand-mark span{width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 8px #fff;}
.brand-name{font-family:var(--font-d);font-weight:700;font-size:19px;letter-spacing:.04em;}
.brand-sub{font-size:11px;color:#9aa1bd;letter-spacing:.02em;margin-top:1px;}
.nav-tabs{display:flex;gap:4px;margin-left:6px;}
.nav-tab{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:9px;font-size:14px;
  font-weight:500;color:#aab0cc;transition:.16s;}
.nav-tab:hover{color:#fff;background:rgba(255,255,255,.06);}
.nav-tab.on{color:#fff;background:rgba(255,255,255,.11);}
.nav-tab.on svg{color:var(--heat-2);}
.nav-right{margin-left:auto;display:flex;align-items:center;gap:14px;}
.role-switch{display:flex;background:rgba(255,255,255,.08);border-radius:9px;padding:3px;}
.role-opt{padding:6px 12px;border-radius:7px;font-size:12.5px;font-weight:600;color:#aab0cc;transition:.16s;
  display:flex;align-items:center;gap:6px;}
.role-opt.on{background:var(--brand);color:#fff;}
.avatar{width:34px;height:34px;border-radius:50%;background:linear-gradient(145deg,#5B4FE9,#3E34B8);
  color:#fff;display:grid;place-items:center;font-weight:600;font-size:13px;font-family:var(--font-d);}

/* ---- layout ---- */
.wrap{max-width:1200px;margin:0 auto;padding:clamp(20px,4vw,40px) clamp(16px,4vw,40px) 80px;}
.page-head{margin-bottom:26px;}
.eyebrow{font-family:var(--font-m);font-size:12px;letter-spacing:.14em;text-transform:uppercase;
  color:var(--ink-faint);margin-bottom:8px;display:flex;align-items:center;gap:8px;}
.page-title{font-size:clamp(26px,4vw,34px);font-weight:700;}
.page-desc{color:var(--ink-soft);font-size:15px;margin-top:8px;max-width:620px;}

/* ---- generic bits ---- */
.badge{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:20px;font-size:11.5px;
  font-weight:600;font-family:var(--font-b);white-space:nowrap;}
.badge-aligned{background:var(--aligned-tint);color:#0a7a5b;}
.badge-heat{background:var(--heat-tint);color:var(--heat-deep);}
.badge-brand{background:var(--brand-tint);color:var(--brand-deep);}
.badge-soft{background:var(--surface-3);color:var(--ink-soft);}
.pill-dept{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--ink-soft);}
.status-dot{width:8px;height:8px;border-radius:50%;display:inline-block;}
.s-open{background:var(--brand);} .s-review{background:var(--heat);}
.s-approved{background:var(--aligned);} .s-closed{background:var(--ink-faint);}

.upvote{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
  min-width:52px;padding:7px 4px;border-radius:11px;border:1.5px solid var(--line);background:var(--surface);
  transition:.15s;flex-shrink:0;}
.upvote:hover{border-color:var(--heat);background:var(--heat-tint);}
.upvote .n{font-family:var(--font-m);font-weight:600;font-size:15px;line-height:1;}
.upvote svg{width:15px;height:15px;color:var(--ink-faint);transition:.15s;}
.upvote:hover svg{color:var(--heat-deep);transform:translateY(-1px);}
.upvote.voted{border-color:var(--heat);background:linear-gradient(160deg,var(--heat-tint),#fff);}
.upvote.voted svg{color:var(--heat-deep);}
.upvote.voted .n{color:var(--heat-deep);}

.btn{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:10px;font-weight:600;
  font-size:14px;transition:.16s;}
.btn-primary{background:var(--brand);color:#fff;box-shadow:0 2px 10px var(--brand-glow);}
.btn-primary:hover{background:var(--brand-deep);}
.btn-heat{background:linear-gradient(135deg,var(--heat-2),var(--heat-deep));color:#fff;
  box-shadow:0 3px 14px rgba(242,104,28,.35);}
.btn-heat:hover{filter:brightness(1.05);}
.btn-ghost{background:var(--surface);border:1.5px solid var(--line);color:var(--ink);}
.btn-ghost:hover{border-color:var(--brand);color:var(--brand-deep);}
.btn-sm{padding:7px 13px;font-size:13px;border-radius:8px;}

/* ---- TIER 1 strategic cards ---- */
.tier-label{display:flex;align-items:center;gap:10px;margin:0 0 14px;}
.tier-label h2{font-size:17px;font-weight:600;}
.tier-label .k{font-family:var(--font-m);font-size:12px;color:var(--ink-faint);letter-spacing:.1em;}
.tier-label .rule{flex:1;height:1px;background:var(--line);}
.focus-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-bottom:38px;}
.focus-card{position:relative;border-radius:16px;padding:20px;overflow:hidden;color:#fff;
  background:linear-gradient(155deg,#232a45,#141a2e);border:1px solid rgba(255,255,255,.06);
  box-shadow:0 10px 30px -14px rgba(20,26,46,.6);display:flex;flex-direction:column;min-height:172px;}
.focus-card::before{content:"";position:absolute;top:-40px;right:-30px;width:130px;height:130px;border-radius:50%;
  background:radial-gradient(circle,var(--brand-glow),transparent 70%);opacity:.9;}
.focus-ic{width:40px;height:40px;border-radius:11px;background:rgba(255,255,255,.1);display:grid;place-items:center;
  margin-bottom:14px;position:relative;}
.focus-ic svg{color:var(--heat-2);}
.focus-card h3{font-size:18px;font-weight:600;position:relative;}
.focus-card .fc-meta{font-family:var(--font-m);font-size:11.5px;color:#9aa1bd;margin-top:6px;position:relative;}
.focus-card .fc-btn{margin-top:auto;display:inline-flex;align-items:center;gap:7px;font-weight:600;font-size:13.5px;
  color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.14);padding:9px 13px;
  border-radius:9px;transition:.16s;align-self:flex-start;position:relative;}
.focus-card .fc-btn:hover{background:var(--brand);border-color:var(--brand);}

/* ---- TIER 2 trending ---- */
.trend-scroll{display:flex;gap:14px;overflow-x:auto;padding:4px 2px 16px;scroll-snap-type:x mandatory;
  margin-bottom:38px;}
.trend-scroll::-webkit-scrollbar{height:8px;}
.trend-scroll::-webkit-scrollbar-thumb{background:var(--line);border-radius:8px;}
.trend-card{scroll-snap-align:start;flex:0 0 268px;background:var(--surface);border:1px solid var(--line);
  border-radius:14px;padding:16px;position:relative;transition:.16s;overflow:hidden;cursor:pointer;}
.trend-card:hover{border-color:var(--heat);transform:translateY(-2px);box-shadow:0 12px 26px -16px rgba(242,104,28,.5);}
.trend-rank{position:absolute;top:0;right:0;width:40px;height:40px;border-radius:0 14px 0 14px;
  display:grid;place-items:center;font-family:var(--font-m);font-weight:600;font-size:14px;color:#fff;
  background:linear-gradient(140deg,var(--heat-2),var(--heat-deep));}
.trend-heat{position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(var(--heat-2),var(--heat-deep));}
.trend-card h4{font-size:15px;font-weight:600;margin:6px 40px 8px 0;line-height:1.3;}
.trend-meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:14px;}
.heat-bar{height:6px;border-radius:6px;background:var(--surface-3);overflow:hidden;margin-top:10px;}
.heat-bar>div{height:100%;border-radius:6px;background:linear-gradient(90deg,var(--heat-2),var(--heat-deep));}

/* ---- board controls ---- */
.board-cols{display:grid;grid-template-columns:1fr 300px;gap:26px;align-items:start;}
@media(max-width:900px){.board-cols{grid-template-columns:1fr;}}
.controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:18px;}
.search{display:flex;align-items:center;gap:8px;background:var(--surface);border:1.5px solid var(--line);
  border-radius:10px;padding:9px 13px;flex:1;min-width:180px;}
.search input{border:none;outline:none;background:none;font-size:14px;font-family:var(--font-b);width:100%;color:var(--ink);}
.deptmenu{display:flex;gap:6px;flex-wrap:wrap;}
.deptchip{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:9px;font-size:13px;
  font-weight:600;background:var(--surface);border:1.5px solid var(--line);color:var(--ink-soft);transition:.14s;}
.deptchip:hover{border-color:var(--brand);}
.deptchip.on{background:var(--ink);color:#fff;border-color:var(--ink);}
.deptchip .c{font-family:var(--font-m);font-size:11px;opacity:.7;}
.viewtoggle{display:flex;background:var(--surface);border:1.5px solid var(--line);border-radius:9px;padding:3px;margin-left:auto;}
.viewtoggle button{padding:6px 10px;border-radius:6px;display:grid;place-items:center;color:var(--ink-faint);transition:.14s;}
.viewtoggle button.on{background:var(--ink);color:#fff;}

/* ---- problem cards ---- */
.dept-section{margin-bottom:28px;}
.dept-h{display:flex;align-items:center;gap:9px;margin-bottom:12px;font-size:14px;font-weight:600;color:var(--ink-soft);}
.dept-h .line{flex:1;height:1px;background:var(--line-soft);}
.prob-grid{display:grid;gap:12px;}
.prob-grid.card{grid-template-columns:repeat(auto-fill,minmax(300px,1fr));}
.prob{display:flex;gap:14px;background:var(--surface);border:1px solid var(--line);border-radius:13px;
  padding:15px;transition:.15s;cursor:pointer;align-items:flex-start;}
.prob:hover{border-color:var(--brand);box-shadow:0 10px 24px -18px var(--brand-glow);transform:translateY(-1px);}
.prob-body{flex:1;min-width:0;}
.prob-top{display:flex;align-items:center;gap:8px;margin-bottom:7px;flex-wrap:wrap;}
.prob h4{font-size:15.5px;font-weight:600;line-height:1.32;margin-bottom:7px;}
.prob-sum{font-size:13px;color:var(--ink-soft);margin-bottom:11px;display:-webkit-box;-webkit-line-clamp:2;
  -webkit-box-orient:vertical;overflow:hidden;}
.prob-foot{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--ink-faint);}
.solcount{display:inline-flex;align-items:center;gap:5px;font-weight:600;color:var(--brand-deep);
  background:var(--brand-tint);padding:3px 9px;border-radius:20px;font-size:11.5px;}
.uc-id{font-family:var(--font-m);font-size:11.5px;color:var(--ink-faint);}

/* ---- side leaderboard ---- */
.side{position:sticky;top:80px;display:flex;flex-direction:column;gap:18px;}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px;}
.panel-h{display:flex;align-items:center;gap:9px;font-weight:600;font-size:15px;margin-bottom:15px;}
.panel-h .ic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--heat-tint);color:var(--heat-deep);}
.lb-row{display:flex;align-items:center;gap:11px;padding:9px 0;border-bottom:1px solid var(--line-soft);}
.lb-row:last-child{border-bottom:none;}
.lb-rank{font-family:var(--font-m);font-weight:600;font-size:13px;width:26px;height:26px;border-radius:8px;
  display:grid;place-items:center;background:var(--surface-3);color:var(--ink-soft);flex-shrink:0;}
.lb-rank.top{background:linear-gradient(140deg,var(--heat-2),var(--heat-deep));color:#fff;}
.lb-name{flex:1;font-size:13px;font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.lb-v{font-family:var(--font-m);font-size:13px;font-weight:600;color:var(--heat-deep);display:flex;align-items:center;gap:3px;}
.stat-row{display:flex;justify-content:space-between;align-items:baseline;padding:7px 0;}
.stat-row .l{font-size:13px;color:var(--ink-soft);}
.stat-row .v{font-family:var(--font-m);font-weight:600;font-size:16px;}

/* ---- modal ---- */
.overlay{position:fixed;inset:0;background:rgba(20,26,46,.55);backdrop-filter:blur(3px);z-index:60;
  display:flex;align-items:flex-start;justify-content:center;padding:32px 16px;overflow-y:auto;}
.modal{background:var(--canvas);border-radius:18px;max-width:960px;width:100%;overflow:hidden;
  box-shadow:0 30px 80px -20px rgba(20,26,46,.6);animation:pop .22s ease;}
@keyframes pop{from{opacity:0;transform:translateY(12px) scale(.985);}to{opacity:1;transform:none;}}
.modal-head{background:var(--surface);padding:22px 26px;border-bottom:1px solid var(--line);position:relative;}
.modal-close{position:absolute;top:18px;right:18px;width:34px;height:34px;border-radius:9px;display:grid;
  place-items:center;color:var(--ink-faint);transition:.14s;}
.modal-close:hover{background:var(--surface-3);color:var(--ink);}
.modal-body{padding:22px 26px 28px;}
.split{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
@media(max-width:720px){.split{grid-template-columns:1fr;}}
.sol{background:var(--surface);border:1px solid var(--line);border-radius:13px;padding:17px;display:flex;
  flex-direction:column;}
.sol.lead{border-color:var(--heat);box-shadow:0 0 0 1px var(--heat) inset;}
.sol h4{font-size:15px;font-weight:600;margin-bottom:9px;padding-right:8px;}
.sol-appr{font-size:13px;color:var(--ink-soft);margin-bottom:14px;flex:1;}
.sol-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:13px;
  border-top:1px solid var(--line-soft);}
.sol-author{font-size:11.5px;color:var(--ink-faint);font-family:var(--font-m);}
.comments{margin-top:14px;}
.comment{display:flex;gap:10px;padding:9px 0;font-size:13px;}
.c-ava{width:26px;height:26px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;
  font-size:11px;font-weight:600;color:#fff;font-family:var(--font-d);background:var(--ink-soft);}
.c-body b{font-weight:600;font-size:12.5px;} .c-body p{margin:2px 0 0;color:var(--ink-soft);}
.addrow{display:flex;gap:8px;margin-top:10px;}
.addrow input{flex:1;border:1.5px solid var(--line);border-radius:9px;padding:9px 12px;font-size:13px;
  font-family:var(--font-b);outline:none;background:var(--surface);}
.addrow input:focus{border-color:var(--brand);}
.icon-btn{width:38px;height:38px;border-radius:9px;background:var(--brand);color:#fff;display:grid;place-items:center;flex-shrink:0;}
.icon-btn:hover{background:var(--brand-deep);}

/* ---- chatbot ---- */
.chat-shell{max-width:760px;margin:0 auto;background:var(--surface);border:1px solid var(--line);
  border-radius:18px;overflow:hidden;display:flex;flex-direction:column;height:min(72vh,640px);}
.chat-top{padding:16px 20px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:12px;
  background:var(--surface-2);}
.bot-ava{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;
  background:linear-gradient(150deg,var(--brand),var(--brand-deep));color:#fff;}
.chat-top .t{font-family:var(--font-d);font-weight:600;font-size:15px;}
.chat-top .s{font-size:12px;color:var(--aligned);display:flex;align-items:center;gap:5px;}
.chat-scroll{flex:1;overflow-y:auto;padding:22px 20px;display:flex;flex-direction:column;gap:14px;background:var(--canvas);}
.msg{display:flex;gap:10px;max-width:88%;}
.msg.user{align-self:flex-end;flex-direction:row-reverse;}
.msg-ava{width:30px;height:30px;border-radius:9px;flex-shrink:0;display:grid;place-items:center;color:#fff;}
.msg.bot .msg-ava{background:linear-gradient(150deg,var(--brand),var(--brand-deep));}
.msg.user .msg-ava{background:var(--ink);}
.bubble{padding:12px 15px;border-radius:14px;font-size:14px;line-height:1.55;}
.msg.bot .bubble{background:var(--surface);border:1px solid var(--line);border-top-left-radius:4px;}
.msg.user .bubble{background:var(--brand);color:#fff;border-top-right-radius:4px;}
.typing{display:flex;gap:4px;padding:14px 15px;}
.typing span{width:7px;height:7px;border-radius:50%;background:var(--ink-faint);animation:bl 1.2s infinite;}
.typing span:nth-child(2){animation-delay:.2s;} .typing span:nth-child(3){animation-delay:.4s;}
@keyframes bl{0%,60%,100%{opacity:.3;}30%{opacity:1;}}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;}
.chip{padding:7px 13px;border-radius:20px;font-size:12.5px;font-weight:500;background:var(--surface);
  border:1.5px solid var(--line);color:var(--brand-deep);transition:.14s;}
.chip:hover{border-color:var(--brand);background:var(--brand-tint);}
.summary-card{background:var(--surface);border:1px solid var(--line);border-radius:13px;overflow:hidden;margin-top:2px;}
.summary-card .sc-h{padding:12px 15px;background:linear-gradient(135deg,var(--brand),var(--brand-deep));color:#fff;
  display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px;}
.summary-card .sc-b{padding:14px 15px;}
.sc-field{margin-bottom:11px;}
.sc-field .k{font-family:var(--font-m);font-size:10.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-faint);margin-bottom:3px;}
.sc-field .v{font-size:13.5px;color:var(--ink);}
.dup-alert{background:var(--heat-tint);border:1px solid var(--heat);border-radius:12px;padding:13px 15px;}
.dup-alert .dh{display:flex;align-items:center;gap:8px;font-weight:600;font-size:13.5px;color:var(--heat-deep);margin-bottom:5px;}
.chat-input{padding:14px 16px;border-top:1px solid var(--line);display:flex;gap:10px;background:var(--surface);}
.chat-input input{flex:1;border:1.5px solid var(--line);border-radius:12px;padding:12px 15px;font-size:14px;
  font-family:var(--font-b);outline:none;}
.chat-input input:focus{border-color:var(--brand);}
.ctx-banner{background:var(--brand-tint);border:1px solid #c9c2f7;border-radius:12px;padding:12px 15px;
  display:flex;align-items:center;gap:10px;margin-bottom:16px;font-size:13.5px;color:var(--brand-deep);}
.ctx-banner b{font-weight:600;}

/* ---- governance ---- */
.gov-tabs{display:flex;gap:6px;margin-bottom:20px;border-bottom:1px solid var(--line);}
.gov-tab{padding:11px 16px;font-weight:600;font-size:14px;color:var(--ink-faint);border-bottom:2px solid transparent;
  margin-bottom:-1px;display:flex;align-items:center;gap:8px;transition:.14s;}
.gov-tab.on{color:var(--ink);border-color:var(--brand);}
.gov-tab .cnt{font-family:var(--font-m);font-size:11px;background:var(--surface-3);padding:1px 7px;border-radius:10px;}
.gov-layout{display:grid;grid-template-columns:1fr 1.15fr;gap:22px;align-items:start;}
@media(max-width:900px){.gov-layout{grid-template-columns:1fr;}}
.gov-list{display:flex;flex-direction:column;gap:10px;}
.gov-item{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:15px;cursor:pointer;transition:.15s;}
.gov-item:hover{border-color:var(--brand);}
.gov-item.on{border-color:var(--brand);box-shadow:0 0 0 1px var(--brand) inset,0 10px 24px -18px var(--brand-glow);}
.gov-item .gi-top{display:flex;align-items:center;gap:9px;margin-bottom:7px;}
.gov-item h4{font-size:14.5px;font-weight:600;line-height:1.3;margin-bottom:9px;}
.gov-metrics{display:flex;gap:16px;font-size:12px;color:var(--ink-soft);}
.gov-metrics b{font-family:var(--font-m);color:var(--ink);}
.detail{position:sticky;top:80px;background:var(--surface);border:1px solid var(--line);border-radius:16px;overflow:hidden;}
.detail-h{padding:20px 22px;border-bottom:1px solid var(--line);}
.detail-sec{padding:18px 22px;border-bottom:1px solid var(--line-soft);}
.detail-sec:last-child{border-bottom:none;}
.detail-sec h5{font-size:12px;font-family:var(--font-m);letter-spacing:.1em;text-transform:uppercase;
  color:var(--ink-faint);margin-bottom:12px;display:flex;align-items:center;gap:7px;}
.check{display:flex;align-items:center;gap:11px;padding:8px 0;cursor:pointer;}
.check .box{width:20px;height:20px;border-radius:6px;border:2px solid var(--line);display:grid;place-items:center;
  flex-shrink:0;transition:.14s;}
.check.on .box{background:var(--aligned);border-color:var(--aligned);}
.check .box svg{width:13px;height:13px;color:#fff;opacity:0;transition:.14s;}
.check.on .box svg{opacity:1;}
.check .lbl{font-size:13.5px;} .check.on .lbl{color:var(--ink-soft);}
.gdpr-bar{height:6px;border-radius:6px;background:var(--surface-3);overflow:hidden;margin-bottom:14px;}
.gdpr-bar>div{height:100%;background:linear-gradient(90deg,var(--aligned),#0a7a5b);transition:.3s;}
.cost-in{display:flex;align-items:center;gap:10px;background:var(--surface-2);border:1.5px solid var(--line);
  border-radius:11px;padding:11px 14px;}
.cost-in span{color:var(--ink-faint);font-family:var(--font-m);}
.cost-in input{border:none;background:none;outline:none;font-family:var(--font-m);font-size:18px;font-weight:600;
  width:100%;color:var(--ink);}
.decide{display:flex;gap:9px;}
.decide .btn{flex:1;justify-content:center;}
.btn-approve{background:var(--aligned);color:#fff;} .btn-approve:hover{filter:brightness(.95);}
.btn-decline{background:var(--surface);border:1.5px solid var(--declined);color:var(--declined);}
.btn-decline:hover{background:var(--declined-tint);}
.decision-tag{display:inline-flex;align-items:center;gap:7px;padding:9px 14px;border-radius:10px;font-weight:600;font-size:13.5px;}
.decision-tag.approved{background:var(--aligned-tint);color:#0a7a5b;}
.decision-tag.declined{background:var(--declined-tint);color:var(--declined);}
.gov-chat{background:var(--surface-2);border-radius:12px;padding:12px;max-height:220px;overflow-y:auto;
  display:flex;flex-direction:column;gap:9px;margin-bottom:12px;}
.gmsg{max-width:85%;padding:9px 12px;border-radius:12px;font-size:13px;line-height:1.5;}
.gmsg.dm{align-self:flex-end;background:var(--brand);color:#fff;border-bottom-right-radius:3px;}
.gmsg.creator{align-self:flex-start;background:var(--surface);border:1px solid var(--line);border-bottom-left-radius:3px;}
.gmsg .who{font-size:10.5px;font-weight:600;opacity:.8;margin-bottom:2px;display:block;}
.empty{text-align:center;padding:50px 20px;color:var(--ink-faint);}
.empty svg{margin-bottom:12px;color:var(--line);}
.gate{max-width:460px;margin:60px auto;text-align:center;background:var(--surface);border:1px solid var(--line);
  border-radius:18px;padding:40px 32px;}
.gate .lk{width:54px;height:54px;border-radius:15px;background:var(--surface-3);display:grid;place-items:center;
  margin:0 auto 18px;color:var(--ink-faint);}

/* ---- toast ---- */
.toast{position:fixed;bottom:26px;left:50%;transform:translateX(-50%);background:var(--ink);color:#fff;
  padding:13px 20px;border-radius:12px;font-size:14px;font-weight:500;z-index:80;display:flex;align-items:center;gap:9px;
  box-shadow:0 14px 40px -12px rgba(20,26,46,.6);animation:toastIn .25s ease;}
.toast svg{color:var(--aligned);}
@keyframes toastIn{from{opacity:0;transform:translate(-50%,14px);}to{opacity:1;transform:translate(-50%,0);}}

/* ---- dark theme ---- */
:root[data-theme="dark"]{
  --canvas:#0F1220; --surface:#171B2C; --surface-2:#1D2236; --surface-3:#242A42;
  --ink:#EDEFF7; --ink-soft:#B4B9D1; --ink-faint:#7B819E; --line:#2B3150; --line-soft:#242A42;
  --brand-tint:#26224A; --heat-tint:#3A2418;
}
:root[data-theme="dark"] .nav{background:#05070F;}
:root[data-theme="dark"] .overlay{background:rgba(5,7,15,.7);}

/* ---- theme / language toggles ---- */
.theme-toggle,.lang-toggle{display:flex;background:rgba(255,255,255,.08);border-radius:9px;padding:3px;}
.theme-toggle button,.lang-toggle button{padding:6px 10px;border-radius:7px;font-size:12.5px;font-weight:600;
  color:#aab0cc;transition:.16s;display:flex;align-items:center;gap:5px;}
.theme-toggle button.on,.lang-toggle button.on{background:var(--brand);color:#fff;}
.sc-input{width:100%;border:1.5px solid var(--line);border-radius:8px;padding:8px 10px;font-size:13.5px;
  font-family:inherit;color:var(--ink);outline:none;background:var(--surface);}
.sc-input:focus{border-color:var(--brand);}
select.sc-input{cursor:pointer;}

/* ---- creator-mode pill / notification bell ---- */
.creator-mode-pill{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:7px;font-size:12.5px;
  font-weight:600;color:#aab0cc;background:rgba(255,255,255,.08);white-space:nowrap;}
.bell-wrap{position:relative;}
.bell-btn{position:relative;width:36px;height:36px;border-radius:9px;display:grid;place-items:center;
  color:#aab0cc;background:rgba(255,255,255,.08);transition:.16s;}
.bell-btn:hover{color:#fff;background:rgba(255,255,255,.14);}
.bell-badge{position:absolute;top:1px;right:1px;min-width:16px;height:16px;padding:0 3px;border-radius:8px;
  background:var(--heat-deep);color:#fff;font-size:10px;font-weight:700;display:grid;place-items:center;
  font-family:var(--font-m);}
.notif-panel{position:absolute;top:46px;right:0;width:300px;background:var(--surface);border:1px solid var(--line);
  border-radius:12px;box-shadow:0 20px 50px -20px rgba(20,26,46,.55);overflow:hidden;z-index:70;}
.notif-panel-h{padding:12px 14px;font-weight:600;font-size:13px;border-bottom:1px solid var(--line-soft);color:var(--ink);}
.notif-item{padding:11px 14px;display:flex;gap:9px;font-size:12.5px;line-height:1.45;color:var(--ink-soft);
  border-bottom:1px solid var(--line-soft);}
.notif-item:last-child{border-bottom:none;}
.notif-item.unread{background:var(--surface-2);color:var(--ink);}
.notif-dot{width:7px;height:7px;border-radius:50%;background:var(--brand);flex-shrink:0;margin-top:5px;}

/* ---- two-column trending panels ---- */
.trend-two-col{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:38px;}
@media(max-width:720px){.trend-two-col{grid-template-columns:1fr;}}
.trend-panel-sub{font-size:11.5px;color:var(--ink-faint);font-weight:500;margin-left:auto;}

@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;}}
`;

/* ---------------- i18n ---------------- */
const DEPT_LABELS = {
  en: { Finance: "Finance", Production: "Production", People: "People & HR", Support: "Customer Support", Legal: "Legal" },
  de: { Finance: "Finanzen", Production: "Produktion", People: "Personal & HR", Support: "Kundensupport", Legal: "Recht" },
};

const STRINGS = {
  en: {
    brandSub: "AI Innovation Hub",
    navIntake: "Intake", navBoard: "Community Board", navGovernance: "Governance",
    roleCreator: "Creator", roleDM: "Decision Maker",
    creatorMode: "Creator Mode",
    notifBellAria: "Notifications",
    notifTitle: "Notifications",
    notif1: "Your solution \"AI agent via email inbox\" just passed 85 votes.",
    notif2: "Dana Reyes commented on \"Manual invoice processing backlog\".",
    notif3: "\"Support tickets get misrouted\" was aligned with a management focus area.",
    trendUseCases: "Top 5 use cases", trendUseCasesSub: "Ranked by community heat",
    trendIdeas: "Top 5 AI ideas", trendIdeasSub: "Ranked by votes", noIdeasYet: "No solutions proposed yet.",

    intakeEyebrow: "Ideation & Intake", intakeTitle: "Pitch an idea",
    intakeDesc: "Describe a pain point in plain language. The assistant shapes it into a use case, warns you if it already exists, and splits it if it's really several problems.",
    chatAssistantName: "Intake Assistant", chatStatus: "online · shapes ideas into use cases",
    chatPlaceholder: "Describe the task or pain point…", chatSendAria: "Send",
    ctxClear: "clear",
    draftedTitle: "Drafted use case",
    fieldTitle: "Title", fieldDept: "Department", fieldProblem: "Problem",
    fieldApproach: "Suggested approach", fieldData: "Likely data needs",
    titlePlaceholder: "Give it a clear, short title", problemPlaceholder: "Describe the problem in your own words",
    postButton: "Post to Community Board", posting: "Posting…",
    dupBadge: "Possible duplicate", dupAddApproach: "Add my approach there", dupPostAnyway: "Post as new anyway",
    addMyApproachChip: "Add my approach there",

    boardEyebrow: "Validation & Crowdsourcing", boardTitle: "Community Board",
    boardDesc: "Vote on the problems worth solving. Open a problem to compare rival AI solutions side by side and back the one you'd actually use.",
    tier1: "Management's strategic focus", tier2: "Trending — the hottest 10", tier3: "Browse problems by department",
    proposeSolution: "Propose a solution",
    searchPlaceholder: "Search problems…", cardView: "Card view", listView: "List view",
    all: "All", noSearchResults: "No problems match that search yet.",
    aligned: "Aligned", alignedWithFocus: "Aligned with focus", alignedMgmtFocus: "Aligned with management focus",
    inReview: "In review", compare: "Compare", by: "by",
    hottestProblems: "Hottest problems", topContributors: "Top contributors", boardGlance: "Board at a glance",
    openProblems: "Open problems", solutionsProposed: "Solutions proposed", alignedToFocus: "Aligned to focus",

    approaches: "APPROACHES", compareSolutions: "Compare the proposed solutions",
    upvoteTheProblem: "upvote the problem",
    voteHint: "Vote for the problem to signal shared pain · vote below for the approach you'd back",
    discussionOnProblem: "Discussion on the problem", noCommentsYet: "No comments yet — start the conversation.",
    addCommentProblem: "Add a comment on this problem…", addCommentApproach: "Comment on this approach…",
    leading: "Leading",

    govGateTitle: "Decision Maker access",
    govGateDesc: "Governance is where management and technical experts evaluate feasibility, cost and compliance, then approve or close use cases. Switch roles to preview it.",
    govGateBtn: "View as Decision Maker",
    govEyebrow: "Decision Making & Governance", govTitle: "Strategy & Governance",
    govDesc: "Evaluate crowdsourced use cases against cost and compliance, question the original creator directly, and move each one to a decision.",
    open: "Open", closed: "Closed", nothingHereYet: "Nothing here yet.",
    votes: "votes", solutions: "solutions", compliance: "compliance",
    aiSummaryLead: "AI summary · leading approach",
    costEstimate: "Cost estimate", oneOffBuild: "one-off build",
    gdprChecklist: "GDPR & data-security checklist",
    askCreator: "Ask the creator", noMessagesYet: "No messages yet. Ask an open question about feasibility, scope or data.",
    messagePlaceholder: "Message",
    decision: "Decision", approveFund: "Approve & fund", decline: "Decline",
    approvedFunded: "Approved & funded", declinedClosed: "Declined and closed",

    toastVoted: "Vote counted — you stoked this problem",
    toastVoteFail: "Couldn't record your vote — please try again.",
    toastCommentSaved: "Comment saved",
    toastCommentFail: "Couldn't save your comment — please try again.",
    toastPosted: "Posted to the Community Board",
  },
  de: {
    brandSub: "KI-Innovationszentrum",
    navIntake: "Aufnahme", navBoard: "Community-Board", navGovernance: "Governance",
    roleCreator: "Ersteller", roleDM: "Entscheidungsträger",
    creatorMode: "Ersteller-Modus",
    notifBellAria: "Benachrichtigungen",
    notifTitle: "Benachrichtigungen",
    notif1: "Deine Lösung „AI agent via email inbox\" hat gerade 85 Stimmen überschritten.",
    notif2: "Dana Reyes hat „Manual invoice processing backlog\" kommentiert.",
    notif3: "„Support tickets get misrouted\" wurde mit einem Management-Fokusbereich abgestimmt.",
    trendUseCases: "Top 5 Anwendungsfälle", trendUseCasesSub: "Sortiert nach Beliebtheit",
    trendIdeas: "Top 5 KI-Ideen", trendIdeasSub: "Sortiert nach Stimmen", noIdeasYet: "Noch keine Lösungen vorgeschlagen.",

    intakeEyebrow: "Ideenfindung & Aufnahme", intakeTitle: "Eine Idee einreichen",
    intakeDesc: "Beschreibe ein Problem in einfachen Worten. Der Assistent formt daraus einen Anwendungsfall, warnt dich bei möglichen Duplikaten und teilt ihn auf, wenn es eigentlich mehrere Probleme sind.",
    chatAssistantName: "Aufnahme-Assistent", chatStatus: "online · formt Ideen zu Anwendungsfällen",
    chatPlaceholder: "Beschreibe die Aufgabe oder das Problem…", chatSendAria: "Senden",
    ctxClear: "entfernen",
    draftedTitle: "Entworfener Anwendungsfall",
    fieldTitle: "Titel", fieldDept: "Abteilung", fieldProblem: "Problem",
    fieldApproach: "Vorgeschlagener Ansatz", fieldData: "Voraussichtlicher Datenbedarf",
    titlePlaceholder: "Gib einen kurzen, klaren Titel ein", problemPlaceholder: "Beschreibe das Problem mit eigenen Worten",
    postButton: "Auf dem Community-Board posten", posting: "Wird gepostet…",
    dupBadge: "Mögliches Duplikat", dupAddApproach: "Meinen Ansatz dort hinzufügen", dupPostAnyway: "Trotzdem als neu posten",
    addMyApproachChip: "Meinen Ansatz dort hinzufügen",

    boardEyebrow: "Validierung & Crowdsourcing", boardTitle: "Community-Board",
    boardDesc: "Stimme über die Probleme ab, die es wert sind, gelöst zu werden. Öffne ein Problem, um konkurrierende KI-Lösungen zu vergleichen und die zu unterstützen, die du wirklich nutzen würdest.",
    tier1: "Strategischer Fokus des Managements", tier2: "Trends — die Top 10", tier3: "Probleme nach Abteilung durchsuchen",
    proposeSolution: "Lösung vorschlagen",
    searchPlaceholder: "Probleme durchsuchen…", cardView: "Kartenansicht", listView: "Listenansicht",
    all: "Alle", noSearchResults: "Keine Probleme entsprechen dieser Suche.",
    aligned: "Abgestimmt", alignedWithFocus: "Mit Fokus abgestimmt", alignedMgmtFocus: "Mit Management-Fokus abgestimmt",
    inReview: "In Prüfung", compare: "Vergleichen", by: "von",
    hottestProblems: "Heißeste Probleme", topContributors: "Top-Beitragende", boardGlance: "Board auf einen Blick",
    openProblems: "Offene Probleme", solutionsProposed: "Vorgeschlagene Lösungen", alignedToFocus: "Auf Fokus abgestimmt",

    approaches: "ANSÄTZE", compareSolutions: "Vorgeschlagene Lösungen vergleichen",
    upvoteTheProblem: "für das Problem stimmen",
    voteHint: "Stimme für das Problem, um gemeinsamen Schmerz zu signalisieren · stimme unten für den Ansatz, den du unterstützen würdest",
    discussionOnProblem: "Diskussion zum Problem", noCommentsYet: "Noch keine Kommentare — starte die Diskussion.",
    addCommentProblem: "Kommentar zu diesem Problem hinzufügen…", addCommentApproach: "Kommentar zu diesem Ansatz…",
    leading: "Führend",

    govGateTitle: "Zugang für Entscheidungsträger",
    govGateDesc: "In der Governance bewerten Management und Fachleute Machbarkeit, Kosten und Compliance und genehmigen oder schließen Anwendungsfälle. Wechsle die Rolle, um eine Vorschau zu sehen.",
    govGateBtn: "Als Entscheidungsträger anzeigen",
    govEyebrow: "Entscheidungsfindung & Governance", govTitle: "Strategie & Governance",
    govDesc: "Bewerte crowdgesourcte Anwendungsfälle nach Kosten und Compliance, frage den Ersteller direkt und triff für jeden eine Entscheidung.",
    open: "Offen", closed: "Geschlossen", nothingHereYet: "Hier gibt es noch nichts.",
    votes: "Stimmen", solutions: "Lösungen", compliance: "Konformität",
    aiSummaryLead: "KI-Zusammenfassung · führender Ansatz",
    costEstimate: "Kostenschätzung", oneOffBuild: "einmalige Erstellung",
    gdprChecklist: "DSGVO- & Datensicherheits-Checkliste",
    askCreator: "Ersteller fragen", noMessagesYet: "Noch keine Nachrichten. Stelle eine offene Frage zu Machbarkeit, Umfang oder Daten.",
    messagePlaceholder: "Nachricht an",
    decision: "Entscheidung", approveFund: "Genehmigen & finanzieren", decline: "Ablehnen",
    approvedFunded: "Genehmigt & finanziert", declinedClosed: "Abgelehnt und geschlossen",

    toastVoted: "Stimme gezählt — du hast dieses Problem angeheizt",
    toastVoteFail: "Deine Stimme konnte nicht gespeichert werden — bitte versuche es erneut.",
    toastCommentSaved: "Kommentar gespeichert",
    toastCommentFail: "Kommentar konnte nicht gespeichert werden — bitte versuche es erneut.",
    toastPosted: "Auf dem Community-Board veröffentlicht",
  },
};

// Templated / dynamic strings that need arguments (counts, names, ids) live here instead
// of in the flat STRINGS dict above.
const MSG = {
  en: {
    greetDefault: "Hi — I'm the intake assistant. Tell me about a task that's eating your team's time, or a place AI could help. I'll turn it into a clear use case for the board.",
    greetCtx: (title, goal) => `You're proposing a solution for the focus area "${title}". Describe the workflow that's slowing your team down and I'll shape it into a use case aimed at ${goal}.`,
    chip1: "Our team re-keys invoices by hand every week",
    chip2: "Support tickets keep landing in the wrong queue",
    chip3: "New hires wait days for their logins",
    dupText: () => "This looks close to something already on the board.",
    dupDetail: (id, title, votes, count) => `${id} · "${title}" already has ${votes} votes and ${count} proposed solution(s).`,
    splitText: () => "That spans a few different problems bundled together. It'll get clearer votes and better solutions if we split it. I'd break it into:",
    splitPart1: "The intake / data-entry part", splitPart2: "The routing / approval part", splitPart3: "The reporting part",
    ctxBanner: (title) => `Brainstorming against management's focus area: `,
    useCases: (n) => `${n} use case${n !== 1 ? "s" : ""}`,
    solutionsCount: (n) => `${n} solution${n !== 1 ? "s" : ""}`,
    solutionsProposedCount: (n) => `${n} solution${n !== 1 ? "s" : ""} proposed`,
    postingStatus: () => "Posting to the backend and running the AI duplicate / scope review…",
    postedDuplicate: (id, dupId) => `Posted as ${id}, but the AI reviewer flagged it as a likely duplicate of use case #${dupId}. It's been flagged for a human to double-check rather than posted live.`,
    postedTooBig: (id, subs) => `Posted as ${id}. The AI reviewer thinks this bundles multiple problems — suggested split: ${subs}.`,
    postedPendingReview: (id, err) => `Posted as ${id}. The AI reviewer is unavailable right now (${err}), so it's flagged for manual review instead of being blocked.`,
    postedOk: (id) => `Posted as ${id}. The workforce can now vote on it and add rival approaches. Head to the board to watch it climb.`,
    postFailed: (err) => `Couldn't post this to the backend: ${err}`,
    complianceStat: (done, total, pct) => `${done}/${total} cleared · ${pct}%`,
    votesOnApproach: (n, author) => `${n} votes on this approach · by ${author}`,
    approvedFundedAmount: (cost) => `Approved & funded — €${cost.toLocaleString()}`,
    commentSavedPts: (n) => `Comment saved · +${n} pts`,
  },
  de: {
    greetDefault: "Hallo — ich bin der Aufnahme-Assistent. Erzähl mir von einer Aufgabe, die eurem Team Zeit kostet, oder einer Stelle, an der KI helfen könnte. Ich forme daraus einen klaren Anwendungsfall für das Board.",
    greetCtx: (title, goal) => `Du schlägst eine Lösung für den Fokusbereich "${title}" vor. Beschreibe den Arbeitsablauf, der euer Team ausbremst, und ich forme daraus einen Anwendungsfall mit dem Ziel: ${goal}.`,
    chip1: "Unser Team tippt Rechnungen jede Woche von Hand ab",
    chip2: "Support-Tickets landen ständig in der falschen Warteschlange",
    chip3: "Neue Mitarbeiter warten tagelang auf ihre Zugänge",
    dupText: () => "Das sieht nach etwas aus, das schon auf dem Board steht.",
    dupDetail: (id, title, votes, count) => `${id} · „${title}" hat bereits ${votes} Stimmen und ${count} vorgeschlagene Lösung(en).`,
    splitText: () => "Das umfasst mehrere gebündelte Probleme. Es bekommt klarere Stimmen und bessere Lösungen, wenn wir es aufteilen. Ich würde es so aufteilen:",
    splitPart1: "Der Aufnahme- / Dateneingabe-Teil", splitPart2: "Der Weiterleitungs- / Freigabe-Teil", splitPart3: "Der Berichts-Teil",
    ctxBanner: (title) => `Brainstorming zum Management-Fokusbereich: `,
    useCases: (n) => `${n} Anwendungsfall${n !== 1 ? "-Fälle" : ""}`,
    solutionsCount: (n) => `${n} Lösung${n !== 1 ? "en" : ""}`,
    solutionsProposedCount: (n) => `${n} vorgeschlagene Lösung${n !== 1 ? "en" : ""}`,
    postingStatus: () => "Wird an das Backend gesendet, KI prüft auf Duplikate / Umfang…",
    postedDuplicate: (id, dupId) => `Als ${id} gespeichert, aber die KI-Prüfung hat es als mögliches Duplikat von Anwendungsfall #${dupId} markiert. Wurde zur manuellen Prüfung markiert statt live gepostet.`,
    postedTooBig: (id, subs) => `Als ${id} gespeichert. Die KI-Prüfung meint, das bündelt mehrere Probleme — Vorschlag zur Aufteilung: ${subs}.`,
    postedPendingReview: (id, err) => `Als ${id} gespeichert. Die KI-Prüfung ist gerade nicht verfügbar (${err}), daher zur manuellen Prüfung markiert statt blockiert.`,
    postedOk: (id) => `Als ${id} gepostet. Das Team kann jetzt darüber abstimmen und eigene Ansätze hinzufügen. Auf dem Board mitverfolgen.`,
    postFailed: (err) => `Konnte nicht ans Backend gesendet werden: ${err}`,
    complianceStat: (done, total, pct) => `${done}/${total} erledigt · ${pct}%`,
    votesOnApproach: (n, author) => `${n} Stimmen für diesen Ansatz · von ${author}`,
    approvedFundedAmount: (cost) => `Genehmigt & finanziert — €${cost.toLocaleString()}`,
    commentSavedPts: (n) => `Kommentar gespeichert · +${n} Pkt.`,
  },
};

const LangContext = createContext({ lang: "en", t: (k) => k, tm: (k) => (() => k), deptLabel: (k) => k });
const useLang = () => useContext(LangContext);

/* ---------------- mock backend: seed data ---------------- */
const DEPTS = {
  Finance:    { icon: Landmark,   label: "Finance" },
  Production: { icon: Factory,    label: "Production" },
  People:     { icon: UserPlus,   label: "People & HR" },
  Support:    { icon: Headphones, label: "Customer Support" },
  Legal:      { icon: ShieldCheck,label: "Legal" }, // intentionally empty → hidden by dynamic menu
};

const FOCUS = [
  { id: "F1", dept: "Production", icon: Factory,
    title: { en: "Automate the Shop Floor", de: "Die Fertigung automatisieren" },
    goal: { en: "reduce manual intervention on the production line", de: "manuelle Eingriffe in der Fertigungslinie reduzieren" } },
  { id: "F2", dept: "Finance", icon: Landmark,
    title: { en: "Predictive Finance", de: "Vorausschauende Finanzplanung" },
    goal: { en: "forecast and close the books with fewer surprises", de: "Prognosen erstellen und Abschlüsse mit weniger Überraschungen durchführen" } },
  { id: "F3", dept: "People", icon: UserPlus,
    title: { en: "Frictionless Onboarding", de: "Reibungsloses Onboarding" },
    goal: { en: "get new hires productive from day one", de: "neue Mitarbeiter ab Tag eins produktiv machen" } },
  { id: "F4", dept: "Support", icon: Headphones,
    title: { en: "Always-On Support", de: "Support rund um die Uhr" },
    goal: { en: "resolve customer issues without the wait", de: "Kundenanliegen ohne Wartezeit lösen" } },
];

const GDPR_TEMPLATE = [
  { en: "Personal data mapped & minimized", de: "Personenbezogene Daten erfasst & minimiert" },
  { en: "Lawful basis documented", de: "Rechtsgrundlage dokumentiert" },
  { en: "Retention window defined", de: "Aufbewahrungsfrist festgelegt" },
  { en: "DPIA completed", de: "Datenschutz-Folgenabschätzung abgeschlossen" },
  { en: "Sub-processor / vendor reviewed", de: "Unterauftragsverarbeiter / Anbieter geprüft" },
  { en: "Access controls & audit logging", de: "Zugriffskontrollen & Audit-Protokollierung" },
];

let CID = 100;
const cid = () => `c${CID++}`;

// NOTE: no longer used to seed `problems` state — kept only as a reference for the
// shape the backend should eventually return. Real data now comes from GET /api/use-cases.
const seedProblems = [
  {
    id: "UC-041", title: "Manual invoice processing backlog", dept: "Finance", focus: "F2",
    creator: "Dana Reyes", ago: "3d", upvotes: 142, status: "review",
    summary: "AP clerks re-key ~400 supplier invoices a week by hand; matching against POs is slow and error-prone, delaying payment runs.",
    comments: [{ id: cid(), who: "Marcus Vale", text: "This is our #1 month-end bottleneck." }],
    solutions: [
      { id: "S1", title: "AI agent via email inbox", author: "Dana Reyes", upvotes: 88,
        approach: "An agent watches the AP mailbox, reads each invoice, extracts fields and 3-way-matches to the PO, then queues clean ones for auto-approval.",
        comments: [{ id: cid(), who: "Priya N.", text: "Love that it needs zero new UI for suppliers." }] },
      { id: "S2", title: "Custom OCR + rules tool", author: "Leo Fisher", upvotes: 41,
        approach: "A dedicated OCR pipeline with a review screen where clerks confirm low-confidence fields before posting to the ERP.",
        comments: [] },
    ],
    gdpr: [true, true, true, false, true, false], cost: 45000, decision: null,
    messages: [{ who: "dm", from: "You", text: "How many of the 400/week are truly non-standard formats?" },
               { who: "creator", from: "Dana Reyes", text: "Roughly 15%. The rest come from ~40 repeat suppliers." }],
  },
  {
    id: "UC-038", title: "Defect detection on the line is manual & slow", dept: "Production", focus: "F1",
    creator: "Sam Okoro", ago: "5d", upvotes: 128, status: "open",
    summary: "QA inspectors visually check parts at the end of the line. Throughput is capped and subtle defects slip through on late shifts.",
    comments: [],
    solutions: [
      { id: "S3", title: "Vision model on line cameras", author: "Sam Okoro", upvotes: 71,
        approach: "Mount cameras over the belt; a trained vision model flags defects in real time and diverts suspect parts automatically.",
        comments: [{ id: cid(), who: "Ivy Chen", text: "We already have cameras on Line 3 we could pilot on." }] },
      { id: "S4", title: "Vibration / sensor anomaly detection", author: "Ravi Patel", upvotes: 38,
        approach: "Attach sensors to the press and detect anomalies upstream, before a bad part is even formed.",
        comments: [] },
    ],
    gdpr: [true, false, false, false, false, true], cost: 0, decision: null, messages: [],
  },
  {
    id: "UC-052", title: "New hires wait days for system access", dept: "People", focus: "F3",
    creator: "Nadia Brooks", ago: "1d", upvotes: 97, status: "open",
    summary: "IT provisioning is ticket-driven; new starters often sit idle for 2–3 days waiting on accounts, VPN and tooling.",
    comments: [{ id: cid(), who: "Tom Lee", text: "Happened to my whole cohort last month." }],
    solutions: [
      { id: "S5", title: "Provisioning agent tied to the offer letter", author: "Nadia Brooks", upvotes: 62,
        approach: "When HR marks a hire as signed, an agent reads the role profile and provisions the standard access bundle automatically, with a manager approval step for anything sensitive.",
        comments: [] },
    ],
    gdpr: [true, true, false, false, true, true], cost: 0, decision: null, messages: [],
  },
  {
    id: "UC-029", title: "Quarterly sales forecasts keep drifting", dept: "Finance", focus: "F2",
    creator: "Marcus Vale", ago: "6d", upvotes: 88, status: "review",
    summary: "Forecasts are built in spreadsheets and consistently miss by double digits, making cash planning unreliable.",
    comments: [],
    solutions: [
      { id: "S6", title: "ML forecast blended with pipeline signals", author: "Marcus Vale", upvotes: 55,
        approach: "A model that blends historical actuals with live CRM pipeline stages to produce a weekly-refreshed forecast with confidence bands.",
        comments: [] },
    ],
    gdpr: [true, true, true, true, false, true], cost: 30000, decision: null, messages: [],
  },
  {
    id: "UC-060", title: "Support tickets get misrouted", dept: "Support", focus: "F4",
    creator: "Ivy Chen", ago: "2d", upvotes: 76, status: "open",
    summary: "Incoming tickets are triaged by hand and land in the wrong queue ~1 in 4 times, adding a full handoff cycle to resolution.",
    comments: [],
    solutions: [
      { id: "S7", title: "Auto-classify & route on intake", author: "Ivy Chen", upvotes: 40,
        approach: "Classify each ticket by product area and urgency at submission and route it straight to the right team with a suggested first reply.",
        comments: [] },
      { id: "S8", title: "Deflection with a knowledge-base copilot", author: "Owen Diaz", upvotes: 29,
        approach: "Offer an answer from the KB before a ticket is even filed, cutting volume on repeat questions.",
        comments: [] },
    ],
    gdpr: [true, false, true, false, false, false], cost: 0, decision: null, messages: [],
  },
  {
    id: "UC-044", title: "Spare-parts inventory is guesswork", dept: "Production", focus: null,
    creator: "Ravi Patel", ago: "8d", upvotes: 54, status: "open",
    summary: "Reorder points are set manually; the plant swings between stockouts that halt lines and cash tied up in dead stock.",
    comments: [],
    solutions: [
      { id: "S9", title: "Demand-based reorder recommendations", author: "Ravi Patel", upvotes: 33,
        approach: "Predict consumption per part from maintenance schedules and usage history, and recommend reorder points weekly.",
        comments: [] },
    ],
    gdpr: [false, false, false, false, false, true], cost: 0, decision: null, messages: [],
  },
  {
    id: "UC-051", title: "Policy documents are impossible to search", dept: "People", focus: null,
    creator: "Tom Lee", ago: "9d", upvotes: 41, status: "open",
    summary: "HR policies live across dozens of PDFs; employees ask HR the same questions because they can't find answers themselves.",
    comments: [],
    solutions: [
      { id: "S10", title: "Grounded Q&A over the policy library", author: "Tom Lee", upvotes: 24,
        approach: "A search assistant that answers policy questions with citations to the exact clause, refusing to answer when it isn't sure.",
        comments: [] },
    ],
    gdpr: [true, true, true, false, true, true], cost: 0, decision: null, messages: [],
  },
  {
    id: "UC-017", title: "Expense report approvals take too long", dept: "Finance", focus: null,
    creator: "Priya Nair", ago: "3w", upvotes: 33, status: "approved",
    summary: "Multi-step manual approval means expenses routinely take 10+ days to reimburse, a persistent morale complaint.",
    comments: [],
    solutions: [
      { id: "S11", title: "Auto-approve low-risk expenses", author: "Priya Nair", upvotes: 19,
        approach: "Auto-approve in-policy expenses under a threshold and route only exceptions to a human.",
        comments: [] },
    ],
    gdpr: [true, true, true, true, true, true], cost: 12000,
    decision: "approved", messages: [],
  },
];

/* ---------------- helpers ---------------- */
const initials = (name) => name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
const totalSolVotes = (p) => p.solutions.reduce((s, x) => s + x.upvotes, 0);

/* ---------------- real backend wiring ---------------- */
// Part 1 (this file): frontend fetch calls. Part 2 (backend, coming next): main.py needs
// to grow a POST /api/use-cases/{id}/upvote route, accept {title, dept, summary, status,
// upvotes, author_id, focus} on POST /api/use-cases, adopt the client-sent `status` as-is
// (per your call — the AI duplicate/too-big review still runs, but only annotates the
// response with is_duplicate/is_too_big/suggested_sub_cases instead of overriding status),
// and let POST /api/use-cases/{id}/comments accept an optional solution_id in the body.
const API_BASE = "http://localhost:8000";

// TODO: replace with the real logged-in user once auth exists.
const CURRENT_USER_ID = 1;

const timeAgo = (iso) => {
  if (!iso) return "";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
};

const guessDeptFromText = (text) => {
  const t = (text || "").toLowerCase();
  if (/invoic|expense|forecast|budget|cash|finance|payment|ledger|rechnung|kosten|zahlung/.test(t)) return "Finance";
  if (/defect|shop|line|inventory|machine|plant|produc|part|sensor|fehler|lager|maschine|fertigung/.test(t)) return "Production";
  if (/hire|onboard|employee|policy|hr|people|staff|payroll|einstellung|mitarbeiter|personal/.test(t)) return "People";
  if (/ticket|support|customer|complaint|call|chat|kunde|beschwerde/.test(t)) return "Support";
  return "Production";
};

// Normalizes a backend use-case row into the shape the UI expects. Written to tolerate
// both the *current* backend (id: number, description, no dept/upvotes) and the shape
// we're asking the backend to grow into next (id, title, dept, summary, status, upvotes),
// so this keeps working as the backend is upgraded in part 2.
const mapUseCase = (uc) => ({
  id: uc.id,
  title: uc.title,
  dept: uc.dept || guessDeptFromText(`${uc.title} ${uc.description || uc.summary || ""}`),
  focus: uc.focus ?? null,
  creator: uc.creator || `User #${uc.author_id ?? "?"}`,
  ago: uc.ago || timeAgo(uc.created_at),
  upvotes: uc.upvotes ?? 0,
  status: uc.status || "open",
  summary: uc.summary || uc.description || "",
  comments: uc.comments || [],
  solutions: uc.solutions || [],
  gdpr: uc.gdpr || [false, false, false, false, false, false],
  cost: uc.cost || 0,
  decision: uc.decision ?? null,
  messages: uc.messages || [],
  aiReview: {
    isDuplicate: uc.is_duplicate ?? false,
    duplicateCaseId: uc.duplicate_case_id ?? null,
    isTooBig: uc.is_too_big ?? false,
    suggestedSubCases: uc.suggested_sub_cases || [],
  },
});

/* ================================================================== */
export default function App() {
  const [page, setPage] = useState("board");
  const [problems, setProblems] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifUnread, setNotifUnread] = useState(2);
  const [loadingProblems, setLoadingProblems] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [voted, setVoted] = useState(new Set());     // problem ids
  const [votedSol, setVotedSol] = useState(new Set()); // solution ids
  const [openProblem, setOpenProblem] = useState(null);
  const [intakeCtx, setIntakeCtx] = useState(null);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(() => (typeof localStorage !== "undefined" && localStorage.getItem("fdy-theme")) || "light");
  const [lang, setLang] = useState(() => (typeof localStorage !== "undefined" && localStorage.getItem("fdy-lang")) || "en");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("fdy-theme", theme); } catch (e) {}
  }, [theme]);
  useEffect(() => {
    try { localStorage.setItem("fdy-lang", lang); } catch (e) {}
  }, [lang]);

  const t = (key) => STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
  const tm = (key) => MSG[lang]?.[key] ?? MSG.en[key];
  const deptLabel = (key) => DEPT_LABELS[lang]?.[key] ?? key;

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600); };

  // GET /api/use-cases — full read from the real DB, replaces seedProblems.
  const fetchProblems = async () => {
    setLoadingProblems(true);
    setLoadError(null);
    try {
      const res = await fetch(`${API_BASE}/api/use-cases`);
      if (!res.ok) throw new Error(`GET /api/use-cases failed: ${res.status}`);
      const data = await res.json();
      setProblems(data.map(mapUseCase));
    } catch (err) {
      console.error("Failed to load use cases from backend:", err);
      setLoadError(err.message);
    } finally {
      setLoadingProblems(false);
    }
  };

  // Fetch once when the app loads.
  useEffect(() => { fetchProblems(); }, []);

  // POST /api/use-cases/{id}/upvote — waits for the backend to confirm before
  // bumping the local count (per your call: not optimistic).
  const upvoteProblem = async (id) => {
    if (voted.has(id)) return;
    try {
      const res = await fetch(`${API_BASE}/api/use-cases/${id}/upvote`, { method: "POST" });
      if (!res.ok) throw new Error(`Upvote failed: ${res.status}`);
      setProblems(ps => ps.map(p => p.id === id ? { ...p, upvotes: p.upvotes + 1 } : p));
      setVoted(v => new Set(v).add(id));
      flash(t("toastVoted"));
    } catch (err) {
      console.error("Failed to upvote:", err);
      flash(t("toastVoteFail"));
    }
  };
  const upvoteSolution = (pid, sid) => {
    if (votedSol.has(sid)) return;
    setProblems(ps => ps.map(p => p.id !== pid ? p : {
      ...p, solutions: p.solutions.map(s => s.id === sid ? { ...s, upvotes: s.upvotes + 1 } : s)
    }));
    setVotedSol(v => new Set(v).add(sid));
    // Solution-level upvotes aren't part of this pass — left local-only for now.
  };
  // POST /api/use-cases/{id}/comments — used for both problem-level comments (sid == null)
  // and solution-level comments (sid present, sent as solution_id in the body so the
  // backend can decide, in part 2, where to attach it).
  const addComment = async (pid, sid, text) => {
    try {
      const res = await fetch(`${API_BASE}/api/use-cases/${pid}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author_id: CURRENT_USER_ID, content: text, solution_id: sid ?? null }),
      });
      if (!res.ok) throw new Error(`Comment failed: ${res.status}`);
      const result = await res.json();

      const newComment = { id: cid(), who: "You", text };
      setProblems(ps => ps.map(p => {
        if (p.id !== pid) return p;
        if (sid == null) return { ...p, comments: [...p.comments, newComment] };
        return { ...p, solutions: p.solutions.map(s => s.id === sid
          ? { ...s, comments: [...s.comments, newComment] } : s) };
      }));
      if (result?.points_awarded) flash(tm("commentSavedPts")(result.points_awarded));
    } catch (err) {
      console.error("Failed to save comment:", err);
      flash(t("toastCommentFail"));
    }
  };
  // POST /api/use-cases — sends the Intake chatbot's drafted use case to the backend.
  // Payload is aligned to the seedProblems shape: {title, dept, summary, status: "open",
  // upvotes: 1}, plus author_id (required by the backend) and focus (management alignment).
  const addProblem = async (payload) => {
    const res = await fetch(`${API_BASE}/api/use-cases`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.detail || `POST /api/use-cases failed: ${res.status}`);
    await fetchProblems(); // pull the persisted row (real id + AI review flags) back in
    flash(t("toastPosted"));
    return result;
  };
  const live = openProblem ? problems.find(p => p.id === openProblem) : null;

  return (
    <LangContext.Provider value={{ lang, t, tm, deptLabel }}>
    <div className="fdy">
      <style>{STYLES}</style>
      <nav className="nav">
        <div className="brand">
          <div className="brand-mark"><span /></div>
          <div>
            <div className="brand-name">FOUNDRY</div>
            <div className="brand-sub">{t("brandSub")}</div>
          </div>
        </div>
        <div className="nav-tabs">
          <NavTab on={page === "intake"} onClick={() => setPage("intake")} icon={MessageSquare} label={t("navIntake")} />
          <NavTab on={page === "board"} onClick={() => setPage("board")} icon={LayoutGrid} label={t("navBoard")} />
        </div>
        <div className="nav-right">
          <div className="lang-toggle">
            <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}><Globe size={13} /> EN</button>
            <button className={lang === "de" ? "on" : ""} onClick={() => setLang("de")}><Globe size={13} /> DE</button>
          </div>
          <div className="theme-toggle">
            <button className={theme === "light" ? "on" : ""} onClick={() => setTheme("light")} aria-label="Light mode"><Sun size={13} /></button>
            <button className={theme === "dark" ? "on" : ""} onClick={() => setTheme("dark")} aria-label="Dark mode"><Moon size={13} /></button>
          </div>
          <div className="creator-mode-pill"><Users size={13} /> {t("creatorMode")}</div>
          <NotificationBell open={notifOpen} setOpen={setNotifOpen} unread={notifUnread} setUnread={setNotifUnread} />
          <div className="avatar">ME</div>
        </div>
      </nav>

      <div className="wrap">
        {page === "intake" && (
          <Intake ctx={intakeCtx} clearCtx={() => setIntakeCtx(null)}
                  problems={problems} addProblem={addProblem} goBoard={() => setPage("board")} />
        )}
        {page === "board" && (
          <Board problems={problems} voted={voted} upvoteProblem={upvoteProblem}
                 openProblem={(id) => setOpenProblem(id)}
                 propose={(f) => { setIntakeCtx(f); setPage("intake"); }} />
        )}
      </div>

      {live && (
        <SplitModal problem={live} close={() => setOpenProblem(null)}
                    votedSol={votedSol} upvoteSolution={upvoteSolution}
                    voted={voted} upvoteProblem={upvoteProblem} addComment={addComment} />
      )}
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
    </LangContext.Provider>
  );
}

function NavTab({ on, onClick, icon: Icon, label }) {
  return (
    <button className={`nav-tab ${on ? "on" : ""}`} onClick={onClick}>
      <Icon size={16} /> {label}
    </button>
  );
}

function NotificationBell({ open, setOpen, unread, setUnread }) {
  const { t } = useLang();
  const ref = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [setOpen]);

  const toggle = () => {
    setOpen(o => !o);
    if (unread > 0) setUnread(0);
  };

  const notifications = [
    { id: 1, text: t("notif1"), unread: true },
    { id: 2, text: t("notif2"), unread: true },
    { id: 3, text: t("notif3"), unread: false },
  ];

  return (
    <div className="bell-wrap" ref={ref}>
      <button className="bell-btn" onClick={toggle} aria-label={t("notifBellAria")}>
        <Bell size={16} />
        {unread > 0 && <span className="bell-badge">{unread}</span>}
      </button>
      {open && (
        <div className="notif-panel">
          <div className="notif-panel-h">{t("notifTitle")}</div>
          {notifications.map(n => (
            <div key={n.id} className={`notif-item ${n.unread ? "unread" : ""}`}>
              {n.unread && <span className="notif-dot" />}
              <span>{n.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================ PAGE 1: INTAKE ============================ */
function Intake({ ctx, clearCtx, problems, addProblem, goBoard }) {
  const { t, tm, lang, deptLabel } = useLang();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    const greet = ctx
      ? { role: "bot", type: "text", text: tm("greetCtx")(ctx.title[lang], ctx.goal[lang]) }
      : { role: "bot", type: "text", text: tm("greetDefault") };
    setMessages([greet]);
  }, [ctx, lang]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing]);

  const guessDept = (txt) => {
    txt = txt.toLowerCase();
    if (/invoic|expense|forecast|budget|cash|finance|payment|ledger|rechnung|kosten|zahlung/.test(txt)) return "Finance";
    if (/defect|shop|line|inventory|machine|plant|produc|part|sensor|fehler|lager|maschine|fertigung/.test(txt)) return "Production";
    if (/hire|onboard|employee|policy|hr|people|staff|payroll|einstellung|mitarbeiter|personal/.test(txt)) return "People";
    if (/ticket|support|customer|complaint|call|chat|kunde|beschwerde/.test(txt)) return "Support";
    return "Production";
  };

  const respond = (text) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const low = text.toLowerCase();
      const dup = /invoic|expense|rechnung/.test(low)
        ? problems.find(p => /invoic|expense|rechnung/.test(p.title.toLowerCase())) : null;
      const broad = text.split(/\s+/).length > 38 || (text.match(/ and | und /g) || []).length >= 3;

      if (dup) {
        setMessages(prev => [...prev, {
          role: "bot", type: "duplicate", dup,
          text: tm("dupText")()
        }]);
      } else if (broad) {
        setMessages(prev => [...prev, {
          role: "bot", type: "split",
          text: tm("splitText")(),
          parts: [tm("splitPart1"), tm("splitPart2"), tm("splitPart3")]
        }]);
      } else {
        const dept = guessDept(text);
        const title = text.length > 60 ? text.slice(0, 57).trim() + "…" : text;
        const approachText = { en: "An AI assistant that handles the repetitive steps and escalates only the exceptions to a person.",
          de: "Ein KI-Assistent, der die sich wiederholenden Schritte übernimmt und nur Ausnahmen an eine Person eskaliert." };
        const dataText = {
          en: dept === "Finance" ? "ERP records, supplier data" : dept === "People" ? "HR records (restricted)" : "operational logs",
          de: dept === "Finance" ? "ERP-Datensätze, Lieferantendaten" : dept === "People" ? "Personalakten (eingeschränkt)" : "Betriebsprotokolle",
        };
        setMessages(prev => [...prev, {
          role: "bot", type: "summary",
          summary: {
            title: title.charAt(0).toUpperCase() + title.slice(1),
            dept,
            problem: text.trim(),
            approach: approachText[lang],
            data: dataText[lang],
          }
        }]);
      }
    }, 900);
  };

  const send = (text) => {
    const val = (text ?? input).trim();
    if (!val) return;
    setMessages(prev => [...prev, { role: "user", type: "text", text: val }]);
    setInput("");
    respond(val);
  };

  const postSummary = async (s) => {
    // Payload aligned with the seedProblems shape, as requested: title / dept / summary /
    // status: "open" / upvotes: 1 — plus author_id (backend requires it) and focus (the
    // management focus area this was drafted against, if any).
    const payload = {
      title: s.title,
      dept: s.dept,
      summary: s.problem,
      status: "open",
      upvotes: 1,
      author_id: CURRENT_USER_ID,
      focus: ctx ? ctx.id : null,
    };
    try {
      const result = await addProblem(payload);
      const data = result.data || result;
      const displayId = data.id ?? "?";
      let text = tm("postedOk")(displayId);
      if (data.is_duplicate) {
        text = tm("postedDuplicate")(displayId, data.duplicate_case_id);
      } else if (data.is_too_big) {
        text = tm("postedTooBig")(displayId, (data.suggested_sub_cases || []).join(", "));
      }
      setMessages(prev => [...prev, { role: "bot", type: "text", text }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "bot", type: "text", text: tm("postFailed")(err.message) }]);
    }
  };

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow"><Sparkles size={13} /> {t("intakeEyebrow")}</div>
        <h1 className="page-title">{t("intakeTitle")}</h1>
        <p className="page-desc">{t("intakeDesc")}</p>
      </div>

      {ctx && (
        <div className="ctx-banner">
          <Target size={17} />
          <span>{tm("ctxBanner")(ctx.title[lang])}<b>{ctx.title[lang]}</b>.
            <button onClick={clearCtx} style={{ marginLeft: 8, textDecoration: "underline", fontWeight: 600 }}>{t("ctxClear")}</button>
          </span>
        </div>
      )}

      <div className="chat-shell">
        <div className="chat-top">
          <div className="bot-ava"><Sparkles size={19} /></div>
          <div>
            <div className="t">{t("chatAssistantName")}</div>
            <div className="s"><CircleDot size={11} /> {t("chatStatus")}</div>
          </div>
        </div>

        <div className="chat-scroll" ref={scrollRef}>
          {messages.map((msg, i) => (
            <Message key={i} m={msg} onPost={postSummary} goBoard={goBoard}
                     onSplit={(p) => send(p)} />
          ))}
          {typing && (
            <div className="msg bot">
              <div className="msg-ava"><Sparkles size={15} /></div>
              <div className="bubble typing"><span /><span /><span /></div>
            </div>
          )}
          {messages.length === 1 && !typing && (
            <div className="chips">
              {[tm("chip1"), tm("chip2"), tm("chip3")].map(c => (
                <button key={c} className="chip" onClick={() => send(c)}>{c}</button>
              ))}
            </div>
          )}
        </div>

        <div className="chat-input">
          <input value={input} onChange={e => setInput(e.target.value)}
                 onKeyDown={e => e.key === "Enter" && send()}
                 placeholder={t("chatPlaceholder")} />
          <button className="icon-btn" onClick={() => send()} aria-label={t("chatSendAria")}><Send size={17} /></button>
        </div>
      </div>
    </div>
  );
}

function DraftedUseCaseCard({ summary, onPost }) {
  const { t, deptLabel } = useLang();
  // Title / Department / Problem start pre-filled from what the assistant drafted, but are
  // all editable — the person can correct them (including the guessed department) before
  // it goes to the backend.
  const [title, setTitle] = useState(summary.title);
  const [dept, setDept] = useState(summary.dept);
  const [problem, setProblem] = useState(summary.problem);
  const [posting, setPosting] = useState(false);

  const handlePost = async () => {
    if (!title.trim() || !problem.trim() || posting) return;
    setPosting(true);
    try {
      await onPost({ ...summary, title: title.trim(), dept, problem: problem.trim() });
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="summary-card">
      <div className="sc-h"><ClipboardCheck size={15} /> {t("draftedTitle")}</div>
      <div className="sc-b">
        <div className="sc-field">
          <div className="k">{t("fieldTitle")}</div>
          <input className="sc-input" value={title} onChange={e => setTitle(e.target.value)}
                 style={{ fontWeight: 600 }} placeholder={t("titlePlaceholder")} />
        </div>
        <div className="sc-field">
          <div className="k">{t("fieldDept")}</div>
          <select className="sc-input" value={dept} onChange={e => setDept(e.target.value)}>
            {Object.keys(DEPTS).map(key => (
              <option key={key} value={key}>{deptLabel(key)}</option>
            ))}
          </select>
        </div>
        <div className="sc-field">
          <div className="k">{t("fieldProblem")}</div>
          <textarea className="sc-input" value={problem} onChange={e => setProblem(e.target.value)}
                    style={{ minHeight: 70, resize: "vertical" }}
                    placeholder={t("problemPlaceholder")} />
        </div>
        <div className="sc-field"><div className="k">{t("fieldApproach")}</div><div className="v">{summary.approach}</div></div>
        <div className="sc-field"><div className="k">{t("fieldData")}</div><div className="v">{summary.data}</div></div>
        <button className="btn btn-primary btn-sm" style={{ marginTop: 4 }}
                disabled={posting || !title.trim() || !problem.trim()} onClick={handlePost}>
          <Plus size={15} /> {posting ? t("posting") : t("postButton")}
        </button>
      </div>
    </div>
  );
}

function Message({ m, onPost, goBoard, onSplit }) {
  const { t, tm } = useLang();
  if (m.role === "user")
    return (
      <div className="msg user">
        <div className="msg-ava">ME</div>
        <div className="bubble">{m.text}</div>
      </div>
    );

  return (
    <div className="msg bot">
      <div className="msg-ava"><Sparkles size={15} /></div>
      <div style={{ maxWidth: "100%" }}>
        {m.text && <div className="bubble" style={{ marginBottom: (m.type !== "text") ? 10 : 0 }}>{m.text}</div>}

        {m.type === "duplicate" && (
          <div className="dup-alert">
            <div className="dh"><AlertTriangle size={16} /> {t("dupBadge")}</div>
            <div style={{ fontSize: 13.5 }}>
              {tm("dupDetail")(m.dup.id, m.dup.title, m.dup.upvotes, m.dup.solutions.length)}
            </div>
            <div className="chips" style={{ marginTop: 10 }}>
              <button className="chip" onClick={goBoard}>{t("dupAddApproach")}</button>
              <button className="chip" onClick={() => onSplit("It's related but a genuinely different workflow")}>{t("dupPostAnyway")}</button>
            </div>
          </div>
        )}

        {m.type === "split" && (
          <div className="chips">
            {m.parts.map(p => (
              <button key={p} className="chip" onClick={() => onSplit(p)}>
                <Split size={12} style={{ marginRight: 5 }} />{p}
              </button>
            ))}
          </div>
        )}

        {m.type === "summary" && <DraftedUseCaseCard summary={m.summary} onPost={onPost} />}
      </div>
    </div>
  );
}

/* ============================ PAGE 2: BOARD ============================ */
function Board({ problems, voted, upvoteProblem, openProblem, propose }) {
  const { t, tm, lang, deptLabel } = useLang();
  const [dept, setDept] = useState("All");
  const [q, setQ] = useState("");
  const [view, setView] = useState("card");

  const trending = useMemo(
    () => [...problems].sort((a, b) => b.upvotes - a.upvotes).slice(0, 10), [problems]);
  const maxVotes = trending.length ? trending[0].upvotes : 1;

  const filtered = useMemo(() => problems.filter(p =>
    (dept === "All" || p.dept === dept) &&
    (q === "" || (p.title + p.summary).toLowerCase().includes(q.toLowerCase()))
  ), [problems, dept, q]);

  // dynamic department menu: only show depts that currently have problems
  const activeDepts = useMemo(() => {
    const counts = {};
    problems.forEach(p => { counts[p.dept] = (counts[p.dept] || 0) + 1; });
    return Object.keys(DEPTS).filter(d => counts[d] > 0).map(d => ({ key: d, count: counts[d] }));
  }, [problems]);

  const byDept = useMemo(() => {
    const g = {};
    filtered.forEach(p => { (g[p.dept] = g[p.dept] || []).push(p); });
    return g;
  }, [filtered]);

  const leaderboard = trending.slice(0, 5);
  // "Top 5 AI ideas" — the highest-upvoted solutions across every use case, regardless
  // of which problem they belong to.
  const topSolutions = useMemo(() => {
    return problems
      .flatMap(p => p.solutions.map(s => ({ ...s, problemId: p.id, problemTitle: p.title })))
      .sort((a, b) => b.upvotes - a.upvotes)
      .slice(0, 5);
  }, [problems]);
  const creators = useMemo(() => {
    const m = {};
    problems.forEach(p => { m[p.creator] = (m[p.creator] || 0) + p.upvotes; });
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [problems]);

  return (
    <div>
      <div className="page-head">
        <div className="eyebrow"><LayoutGrid size={13} /> {t("boardEyebrow")}</div>
        <h1 className="page-title">{t("boardTitle")}</h1>
        <p className="page-desc">{t("boardDesc")}</p>
      </div>

      <div className="tier-label"><h2>{t("tier1")}</h2><div className="rule" /></div>
      <div className="focus-grid">
        {FOCUS.map(f => {
          const Icon = f.icon;
          const count = problems.filter(p => p.focus === f.id).length;
          return (
            <div key={f.id} className="focus-card">
              <div className="focus-ic"><Icon size={20} /></div>
              <h3>{f.title[lang]}</h3>
              <div className="fc-meta">{deptLabel(f.dept)} · <span>{tm("useCases")(count)}</span></div>
              <button className="fc-btn" onClick={() => propose(f)}>
                <Lightbulb size={14} /> {t("proposeSolution")} <ArrowRight size={14} />
              </button>
            </div>
          );
        })}
      </div>

      <div className="tier-label"><h2>{t("tier2")}</h2><div className="rule" /></div>
      <div className="trend-two-col">
        <div className="panel">
          <div className="panel-h">
            <div className="ic"><Flame size={16} /></div> {t("trendUseCases")}
            <span className="trend-panel-sub">{t("trendUseCasesSub")}</span>
          </div>
          {leaderboard.map((p, i) => (
            <div key={p.id} className="lb-row" style={{ cursor: "pointer" }} onClick={() => openProblem(p.id)}>
              <div className={`lb-rank ${i === 0 ? "top" : ""}`}>{i + 1}</div>
              <div className="lb-name">{p.title}</div>
              <div className="lb-v" style={{ color: "var(--heat-deep)" }}><Flame size={12} />{p.upvotes}</div>
            </div>
          ))}
        </div>
        <div className="panel">
          <div className="panel-h">
            <div className="ic" style={{ background: "var(--brand-tint)", color: "var(--brand-deep)" }}><Lightbulb size={16} /></div> {t("trendIdeas")}
            <span className="trend-panel-sub">{t("trendIdeasSub")}</span>
          </div>
          {topSolutions.length === 0 && <p style={{ fontSize: 12.5, color: "var(--ink-faint)" }}>{t("noIdeasYet")}</p>}
          {topSolutions.map((s, i) => (
            <div key={s.id} className="lb-row" style={{ cursor: "pointer" }} onClick={() => openProblem(s.problemId)}>
              <div className={`lb-rank ${i === 0 ? "top" : ""}`}>{i + 1}</div>
              <div className="lb-name">{s.title}</div>
              <div className="lb-v" style={{ color: "var(--heat-deep)" }}><ArrowUp size={12} />{s.upvotes}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="tier-label"><h2>{t("tier3")}</h2><div className="rule" /></div>

      <div>
        <div>
          <div className="controls">
            <div className="search">
              <Search size={16} color="var(--ink-faint)" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder={t("searchPlaceholder")} />
            </div>
            <div className="viewtoggle">
              <button className={view === "card" ? "on" : ""} onClick={() => setView("card")} aria-label={t("cardView")}><LayoutGrid size={15} /></button>
              <button className={view === "list" ? "on" : ""} onClick={() => setView("list")} aria-label={t("listView")}><List size={15} /></button>
            </div>
          </div>

          <div className="deptmenu" style={{ marginBottom: 22 }}>
            <button className={`deptchip ${dept === "All" ? "on" : ""}`} onClick={() => setDept("All")}>
              {t("all")} <span className="c">{problems.length}</span>
            </button>
            {activeDepts.map(({ key, count }) => {
              const Icon = DEPTS[key].icon;
              return (
                <button key={key} className={`deptchip ${dept === key ? "on" : ""}`} onClick={() => setDept(key)}>
                  <Icon size={13} /> {deptLabel(key)} <span className="c">{count}</span>
                </button>
              );
            })}
          </div>

          {Object.keys(byDept).length === 0 && (
            <div className="empty"><Search size={38} /><div>{t("noSearchResults")}</div></div>
          )}

          {Object.entries(byDept).map(([d, list]) => {
            const Icon = DEPTS[d].icon;
            return (
              <div key={d} className="dept-section">
                <div className="dept-h"><Icon size={15} /> {deptLabel(d)} <div className="line" /></div>
                <div className={`prob-grid ${view}`}>
                  {list.map(p => (
                    <ProblemCard key={p.id} p={p} voted={voted.has(p.id)}
                                 onVote={() => upvoteProblem(p.id)} onOpen={() => openProblem(p.id)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ProblemCard({ p, voted, onVote, onOpen }) {
  const { t, tm, deptLabel } = useLang();
  const Icon = DEPTS[p.dept].icon;
  return (
    <div className="prob" onClick={onOpen}>
      <button className={`upvote ${voted ? "voted" : ""}`}
              onClick={(e) => { e.stopPropagation(); onVote(); }}
              aria-label="Upvote problem">
        <ArrowUp /><span className="n">{p.upvotes}</span>
      </button>
      <div className="prob-body">
        <div className="prob-top">
          <span className="uc-id">{p.id}</span>
          {p.focus && <span className="badge badge-aligned"><Target size={11} /> {t("alignedWithFocus")}</span>}
          {p.status === "review" && <span className="badge badge-heat"><Zap size={11} /> {t("inReview")}</span>}
        </div>
        <h4>{p.title}</h4>
        <p className="prob-sum">{p.summary}</p>
        <div className="prob-foot">
          <span className="solcount"><Lightbulb size={12} /> {tm("solutionsProposedCount")(p.solutions.length)}</span>
          <span className="pill-dept"><Icon size={13} /> {deptLabel(p.dept)}</span>
          <span>· {t("by")} {p.creator}</span>
          <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 5, color: "var(--brand)", fontWeight: 600 }}>
            {t("compare")} <ChevronRight size={14} />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---- split-view modal (parent → child solutions) ---- */
function SplitModal({ problem, close, votedSol, upvoteSolution, voted, upvoteProblem, addComment }) {
  const { t, deptLabel } = useLang();
  const Icon = DEPTS[problem.dept].icon;
  const [pComment, setPComment] = useState("");
  const leadId = [...problem.solutions].sort((a, b) => b.upvotes - a.upvotes)[0]?.id;

  return (
    <div className="overlay" onClick={close}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <button className="modal-close" onClick={close}><X size={19} /></button>
          <div className="prob-top" style={{ marginBottom: 10 }}>
            <span className="uc-id">{problem.id}</span>
            <span className="pill-dept"><Icon size={13} /> {deptLabel(problem.dept)}</span>
            {problem.focus && <span className="badge badge-aligned"><Target size={11} /> {t("alignedMgmtFocus")}</span>}
          </div>
          <h2 style={{ fontSize: 22, marginBottom: 6 }}>{problem.title}</h2>
          <p style={{ color: "var(--ink-soft)", fontSize: 14, maxWidth: 640 }}>{problem.summary}</p>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 16 }}>
            <button className={`upvote ${voted.has(problem.id) ? "voted" : ""}`} style={{ flexDirection: "row", gap: 8, minWidth: 0, padding: "9px 15px" }}
                    onClick={() => upvoteProblem(problem.id)}>
              <Flame size={16} /><span className="n">{problem.upvotes}</span>
              <span style={{ fontFamily: "var(--font-b)", fontSize: 12.5, fontWeight: 600 }}>{t("upvoteTheProblem")}</span>
            </button>
            <span style={{ fontSize: 13, color: "var(--ink-faint)" }}>
              {t("voteHint")}
            </span>
          </div>
        </div>

        <div className="modal-body">
          <div className="tier-label" style={{ marginBottom: 16 }}>
            <span className="k">{problem.solutions.length} {t("approaches")}</span>
            <h2 style={{ fontSize: 15 }}>{t("compareSolutions")}</h2><div className="rule" />
          </div>

          <div className="split">
            {problem.solutions.map(s => (
              <SolutionCard key={s.id} s={s} lead={s.id === leadId && problem.solutions.length > 1}
                            voted={votedSol.has(s.id)}
                            onVote={() => upvoteSolution(problem.id, s.id)}
                            onComment={(txt) => addComment(problem.id, s.id, txt)} />
            ))}
          </div>

          {/* problem-level discussion */}
          <div className="panel" style={{ marginTop: 20 }}>
            <div className="panel-h" style={{ fontSize: 14 }}>
              <div className="ic" style={{ background: "var(--surface-3)", color: "var(--ink-soft)" }}><MessageCircle size={15} /></div>
              {t("discussionOnProblem")}
            </div>
            {problem.comments.length === 0 && <p style={{ fontSize: 13, color: "var(--ink-faint)" }}>{t("noCommentsYet")}</p>}
            {problem.comments.map(c => (
              <div key={c.id} className="comment">
                <div className="c-ava">{initials(c.who)}</div>
                <div className="c-body"><b>{c.who}</b><p>{c.text}</p></div>
              </div>
            ))}
            <div className="addrow">
              <input value={pComment} onChange={e => setPComment(e.target.value)}
                     onKeyDown={e => { if (e.key === "Enter" && pComment.trim()) { addComment(problem.id, null, pComment.trim()); setPComment(""); } }}
                     placeholder={t("addCommentProblem")} />
              <button className="icon-btn" onClick={() => { if (pComment.trim()) { addComment(problem.id, null, pComment.trim()); setPComment(""); } }}><Send size={16} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SolutionCard({ s, lead, voted, onVote, onComment }) {
  const { t } = useLang();
  const [txt, setTxt] = useState("");
  return (
    <div className={`sol ${lead ? "lead" : ""}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 4 }}>
        <h4>{s.title}</h4>
        {lead && <span className="badge badge-heat" style={{ flexShrink: 0 }}><Flame size={11} /> {t("leading")}</span>}
      </div>
      <p className="sol-appr">{s.approach}</p>
      <div className="sol-foot">
        <span className="sol-author">{t("by")} {s.author}</span>
        <button className={`upvote ${voted ? "voted" : ""}`} style={{ flexDirection: "row", gap: 7, minWidth: 0, padding: "7px 13px" }}
                onClick={onVote}>
          <ArrowUp size={14} /><span className="n">{s.upvotes}</span>
        </button>
      </div>
      <div className="comments">
        {s.comments.map(c => (
          <div key={c.id} className="comment">
            <div className="c-ava">{initials(c.who)}</div>
            <div className="c-body"><b>{c.who}</b><p>{c.text}</p></div>
          </div>
        ))}
        <div className="addrow">
          <input value={txt} onChange={e => setTxt(e.target.value)}
                 onKeyDown={e => { if (e.key === "Enter" && txt.trim()) { onComment(txt.trim()); setTxt(""); } }}
                 placeholder={t("addCommentApproach")} />
          <button className="icon-btn" style={{ width: 34, height: 34 }}
                  onClick={() => { if (txt.trim()) { onComment(txt.trim()); setTxt(""); } }}><Send size={15} /></button>
        </div>
      </div>
    </div>
  );
}


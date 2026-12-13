// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = /* css */ `
:root{--background:#0e1420;--surface:#182233;--surface-alt:#202b3e;--text:#eef2f7;--muted:#a7b1c2;--accent:#ffc233;--on-accent:#1a1204;--secondary:#3fd2c7;--line:#2c3950;--line-strong:#586f94;--radius:16px;--radius-s:10px;--radius-xs:6px}
html{background:var(--background);color:var(--text)}body{font:17px/1.6 'Hanken Grotesk',system-ui,sans-serif}
h1,h2,h3{font-family:'Archivo Black','Hanken Grotesk',sans-serif;font-weight:400;letter-spacing:.005em;text-wrap:balance}
p{text-wrap:pretty}.ss-section{padding-top:56px;padding-bottom:56px}
a{color:var(--text)}a:focus-visible,button:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid var(--secondary);outline-offset:2px}
.ss-tool{background:var(--surface);border-radius:var(--radius);padding:20px}
.ss-canvas{background:#0a0f18;border-radius:12px;position:relative;overflow:hidden}
.ss-canvas .meter{display:flex;align-items:flex-end;gap:6px;height:100%;padding:24px}.ss-canvas .meter span{flex:1;background:#3a3220;border-radius:3px 3px 0 0;min-height:12%}
.ss-canvas[data-state=playing] .meter span{background:var(--accent)}
.ss-hint{position:absolute;inset:0;display:grid;place-items:center;color:var(--muted);font-weight:600}
.ss-primary{height:48px;border:0;border-radius:var(--radius-s);background:var(--accent);color:var(--on-accent);font:700 16px 'Hanken Grotesk',sans-serif;cursor:pointer;padding:0 24px;transition:background .22s ease,transform .12s ease}
.ss-primary:hover{background:#e6ad1f}.ss-primary:active{transform:translateY(1px)}
.ss-primary[aria-disabled=true]{background:#54452a;color:#c9b98c;cursor:not-allowed}
.ss-secondary{height:44px;border-radius:var(--radius-s);background:transparent;border:2px solid var(--line-strong);color:var(--text);font:600 15px 'Hanken Grotesk',sans-serif;cursor:pointer;padding:0 18px;transition:border-color .22s ease}
.ss-secondary:hover{border-color:var(--text)}
.ss-drop{border:2px dashed var(--line-strong);border-radius:12px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;transition:border-color .22s ease,background .22s ease}
.ss-drop:hover{border-color:var(--muted)}.ss-drop.drag-over{border-color:var(--accent);background:var(--surface-alt)}
select,input[type=text],input[type=email],textarea{appearance:none;width:100%;height:48px;border:2px solid var(--line-strong);border-radius:var(--radius-s);background:var(--surface-alt);color:var(--text);font:inherit;padding:0 14px}
select:hover,input:hover,textarea:hover{border-color:var(--muted)}
select{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path d='M1 1l4 4 4-4' fill='none' stroke='%23a7b1c2' stroke-width='1.8' stroke-linecap='round'/></svg>");background-position:calc(100% - 16px) 21px;background-size:10px 6px;background-repeat:no-repeat}
input[type=range]{accent-color:var(--accent);height:44px;width:100%}
.track-chip{font-variant-numeric:tabular-nums;background:var(--surface-alt);border-radius:var(--radius-xs);padding:6px 12px;color:var(--muted)}
.ss-play{width:48px;height:48px;border-radius:50%;border:0;background:var(--surface-alt);color:var(--text);cursor:pointer;display:grid;place-items:center;transition:background .22s ease}
.ss-play:hover{background:#34455f}.ss-play:active{background:#1a2434}
.progressbar{height:8px;border-radius:4px;background:var(--surface-alt);overflow:hidden}.progressbar>div{height:100%;background:var(--accent);width:0%}
.time{font-variant-numeric:tabular-nums;color:var(--muted)}
.media-frame{border-radius:var(--radius);overflow:hidden;background:var(--surface)}.media-frame img{display:block;width:100%;filter:saturate(.85) contrast(1.05)}
.credit{font-size:13px;color:var(--muted)}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{padding:12px 14px;text-align:left;border-bottom:1px solid var(--line)}
/* Workbench (Stage.tsx) */
.viz{position:relative;display:block}
.ss-stage{background:var(--surface);border-radius:var(--radius);padding:18px}
.ss-stage-grid{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:18px;align-items:start}
.ss-ctrl{display:flex;flex-direction:column;gap:14px;min-width:0}
.ss-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px;min-width:0}
.ss-exp-fields{grid-template-columns:1fr 1fr 1fr}
.ss-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.ss-field>span{font-size:13px;font-weight:700;color:var(--muted)}
.ss-trackchip{font-variant-numeric:tabular-nums;background:var(--surface-alt);border-radius:var(--radius-xs);padding:8px 12px;color:var(--text);font-size:13px;overflow-wrap:anywhere}
.ss-drop.has-file{border-style:solid;background:var(--surface-alt)}
.ss-drop-icon{width:26px;height:26px;color:var(--muted)}
.ss-drop-text{color:var(--muted);font-size:13.5px;line-height:1.4}
.ss-drop-btn{height:40px;border-radius:var(--radius-s);border:0;background:var(--surface-alt);color:var(--text);font:600 14px 'Hanken Grotesk',sans-serif;cursor:pointer;padding:0 16px;transition:background .22s ease}
.ss-drop-btn:hover{background:#46587a}.ss-drop-btn:active{background:#1a2434}
.ss-privacy{font-size:13px;color:var(--muted);text-align:center}
.ss-playrow{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.ss-time{font-variant-numeric:tabular-nums;color:var(--muted);font-size:14px}
.ss-error{color:#ff9d9d;font-size:14px}
.ss-export{margin-top:16px;display:flex;flex-direction:column;gap:12px}
.ss-exp-out video{width:100%;border-radius:12px;display:block;background:#0a0f18}
.ss-exp-working,.ss-exp-done,.ss-exp-stage{font-size:13.5px;color:var(--muted)}
.ss-bar{height:8px;border-radius:4px;background:var(--surface-alt);overflow:hidden}
.ss-bar>div{height:100%;background:var(--accent);width:0%;transition:width .3s ease}
.ss-estimate{font-size:13px;color:var(--muted)}
.ss-wait-note{font-size:13px;color:var(--muted)}
.ss-dismiss{background:none;border:0;color:var(--muted);cursor:pointer;font:inherit;font-size:13px;text-decoration:underline;padding:0}
.ss-filecard{display:flex;align-items:center;justify-content:space-between;gap:8px;background:var(--surface-alt);border-radius:var(--radius-xs);padding:8px 12px;font-size:13px;color:var(--muted);overflow-wrap:anywhere}
.ss-outro-tag{font-size:13px;color:var(--muted)}
.capability-actions{display:flex;gap:10px;flex-wrap:wrap}
@media(max-width:900px){.ss-stage-grid{grid-template-columns:1fr}}
@media(max-width:560px){.ss-fields,.ss-exp-fields{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}.ss-canvas[data-state=playing] .meter span{height:48%}}

/* The site chrome, shared sections and page components (Stage Dark).
   Moved out of components/native/site.tsx so every page ships one sheet. */
.av-page{min-height:100vh;display:flex;flex-direction:column}
.av-main{flex:1}
.av-shell{max-width:1160px;margin:0 auto;padding:0 24px;width:100%}
.av-skip{position:fixed;left:16px;top:12px;z-index:60;transform:translateY(-200%);background:var(--accent);color:var(--on-accent);font:700 14px 'Hanken Grotesk',sans-serif;padding:10px 16px;border-radius:var(--radius-xs);transition:transform .2s ease}
.av-skip:focus{transform:none}
.av-header{position:sticky;top:0;z-index:40;background:rgba(14,20,32,.94);backdrop-filter:blur(8px)}
.av-header-row{display:flex;align-items:center;gap:30px;height:64px}
.av-brand{display:flex;align-items:center;gap:10px;color:var(--text);text-decoration:none}
.av-brandname{font:400 18px 'Archivo Black','Hanken Grotesk',sans-serif;letter-spacing:.01em}
.av-mark{display:flex;align-items:flex-end;gap:3px;height:20px}
.av-mark i{display:block;width:3px;background:var(--accent);border-radius:2px}
.av-mark i:nth-child(1){height:8px}.av-mark i:nth-child(2){height:15px}.av-mark i:nth-child(3){height:20px}.av-mark i:nth-child(4){height:11px}
.av-nav{display:flex;align-items:center;gap:26px}
.av-navlink{color:var(--muted);text-decoration:none;font:600 15.5px 'Hanken Grotesk',sans-serif;padding:8px 2px;transition:color .2s ease}
.av-navlink:hover{color:var(--text)}
.av-navlink[aria-current=page]{color:var(--accent)}
.av-cta{margin-left:auto;height:44px;display:inline-flex;align-items:center;background:var(--accent);color:var(--on-accent);font:700 15px 'Hanken Grotesk',sans-serif;padding:0 20px;border-radius:var(--radius-s);text-decoration:none;transition:background .2s ease,transform .12s ease}
.av-cta:hover{background:#e6ad1f}
.av-cta:active{transform:translateY(1px)}
.av-toolzone{padding-top:36px}
.av-h1{font-size:clamp(30px,4.2vw,44px);line-height:1.12;margin-bottom:20px;max-width:26ch}
.av-h1page{font-size:clamp(28px,3.4vw,38px)}
.av-band{background:#131c2b}
.av-ledeband{padding:44px 0}
.av-lede{font-size:20px;line-height:1.65;color:var(--text);max-width:62ch}
.av-section{padding:56px 0}
.av-section h2{font-size:clamp(23px,2.4vw,28px);margin-bottom:14px}
.av-prose{color:var(--muted);font-size:17px;line-height:1.65;max-width:76ch}
.av-prose a,.av-faqrow dd a,.av-tier-body a{color:var(--secondary);text-decoration:underline;text-underline-offset:3px}
.av-prose strong,.av-faqrow dd strong{color:var(--text)}
.av-steps{list-style:none;counter-reset:avstep;display:flex;flex-direction:column;gap:20px;margin-top:20px}
.av-steps li{display:flex;gap:14px;align-items:flex-start}
.av-stepnum{counter-increment:avstep;flex:0 0 34px;height:34px;border-radius:50%;background:var(--surface-alt);color:var(--accent);display:grid;place-items:center;font:700 15px 'Hanken Grotesk',sans-serif}
.av-stepnum::before{content:counter(avstep)}
.av-steps h3{font-size:17px;margin-bottom:4px}
.av-steps p{color:var(--muted);font-size:16px;line-height:1.6}
.av-cards{display:grid;gap:16px;margin-top:24px}
.av-cards-2{grid-template-columns:repeat(2,1fr)}
.av-cards-3{grid-template-columns:repeat(3,1fr)}
.av-cards-4{grid-template-columns:repeat(4,1fr)}
.av-card{background:var(--surface);border-radius:var(--radius-s);padding:22px}
.av-card h3{font-size:17px;margin-bottom:8px}
.av-card p{color:var(--muted);font-size:15.5px;line-height:1.6}
.av-figure{margin:0}
.av-figure img{width:100%;display:block;border-radius:var(--radius-s)}
.av-figure figcaption{font-size:13px;color:var(--muted);margin-top:8px}
.av-points{list-style:none;display:flex;flex-direction:column;gap:16px;margin-top:18px}
.av-points li{display:flex;flex-direction:column;gap:3px}
.av-points strong{color:var(--text);font-size:16px}
.av-points span{color:var(--muted);font-size:15.5px;line-height:1.6}
.av-faq{margin-top:6px;display:flex;flex-direction:column;gap:22px;max-width:80ch}
.av-faqrow dt{font-weight:700;color:var(--text);font-size:17px;margin-bottom:6px}
.av-faqrow dd{color:var(--muted);font-size:16px;line-height:1.65;margin:0}
.av-closing{background:var(--surface);padding:64px 0}
.av-closing-in{max-width:660px;text-align:center;display:flex;flex-direction:column;gap:16px;align-items:center}
.av-closing-in h2{font-size:clamp(24px,2.6vw,30px)}
.av-closing-in p{color:var(--muted);font-size:17px}
.av-closing-btn{height:48px;display:inline-flex;align-items:center;justify-content:center;min-width:260px;background:var(--accent);color:var(--on-accent);font:700 16px 'Hanken Grotesk',sans-serif;border-radius:var(--radius-s);text-decoration:none;padding:0 26px;transition:background .2s ease,transform .12s ease}
.av-closing-btn:hover{background:#e6ad1f}
.av-closing-btn:active{transform:translateY(1px)}
.av-tablewrap{margin-top:24px}
.av-table-scroll{overflow-x:auto}
.av-table{min-width:640px;font-size:15.5px}
.av-table caption{color:var(--muted);text-align:left;font-size:14px;padding-bottom:10px}
.av-table th{color:var(--muted);font-size:13.5px;font-weight:700;border-bottom:1px solid var(--line-strong)}
.av-table td{color:#c3cddd}
.av-checked{font-size:13px;color:var(--muted);margin-top:10px}
.av-launch{display:flex;gap:10px;align-items:baseline;background:var(--surface);border-radius:var(--radius-s);padding:12px 16px;color:var(--muted);font-size:15px;margin-top:18px;max-width:640px}
.av-launch strong{color:var(--text)}
/* pricing */
.av-tiers{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:26px;align-items:stretch}
.av-tier{background:var(--surface);border-radius:var(--radius-s);padding:24px 22px;display:flex;flex-direction:column;gap:12px}
.av-tier-rec{background:var(--surface-alt);border:2px solid var(--accent)}
.av-tier h3{font-size:18px}
.av-price{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.av-price-big{font:400 30px 'Archivo Black','Hanken Grotesk',sans-serif;color:var(--accent)}
.av-price-unit{color:var(--muted);font-size:14.5px}
.av-price s{color:var(--muted);font-size:15px}
.av-tier-alt{color:var(--secondary);font-size:14px;line-height:1.5}
.av-tier-body{color:var(--muted);font-size:15px;line-height:1.6;margin-top:auto}
.av-tier-soon{align-self:flex-start;background:var(--surface-alt);border-radius:999px;padding:5px 12px;font-size:13px;color:var(--muted)}
/* contact */
.av-contact-grid{display:grid;grid-template-columns:6fr 5fr;gap:44px;align-items:start;margin-top:26px}
.av-contact-block + .av-contact-block{margin-top:30px}
.av-mail-big{display:inline-block;color:var(--secondary);font:700 19px 'Hanken Grotesk',sans-serif;text-decoration:underline;text-underline-offset:4px;margin:6px 0 4px}
.av-quietlink{color:var(--secondary);font:600 15.5px 'Hanken Grotesk',sans-serif;text-decoration:underline;text-underline-offset:3px;display:inline-block;padding:6px 0}
/* legal */
.av-legalhead{padding:44px 0 6px}
@media(max-width:960px){
  .av-split{grid-template-columns:1fr}
  .av-contact-grid{grid-template-columns:1fr}
  .av-tiers{grid-template-columns:repeat(2,1fr)}
  .av-footer-top{grid-template-columns:1fr 1fr}
  .av-cards-4{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:700px){
  .av-header-row{flex-wrap:wrap;height:auto;padding:12px 0;row-gap:4px}
  .av-nav{order:3;width:100%;gap:18px;padding-bottom:2px}
  .av-cta{height:40px}
  .av-cards-2,.av-cards-3,.av-cards-4{grid-template-columns:1fr}
  .av-tiers{grid-template-columns:1fr}
  .av-lede{font-size:18px}
  .av-section{padding:44px 0}
}
`;

"""Fix banner CTAs: BPM->checkout $250, BPMF->checkout $19.99, BIOMASS->hide button."""
import sys
sys.path.insert(0, r"C:\Users\eng_a\Documents\Genba Ikigai\scripts")
from ka_build_lib import back
from playwright.sync_api import sync_playwright

JOBS = [
    ("19667190", "$250", "Enrol Now — $250", True),
    ("20428437", "$19.99", "Enrol Now — $19.99", True),
    ("19807852", None, None, False),   # closed course: hide button
]

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:9444")
    ctx = b.contexts[0]
    page = ctx.new_page()
    for pid, plan, btn, enable in JOBS:
        print("=====", pid)
        page.goto(f"https://academy.continuousimprovement.education/admin/site/pages/{pid}/edit",
                  wait_until="domcontentloaded", timeout=90000)
        page.wait_for_timeout(9000)
        # banner is block 0 on all three
        page.locator("li.BlockList-block").nth(0).click()
        page.wait_for_timeout(2500)
        # scroll sidebar to bottom so all controls mount
        page.evaluate("""() => {
          const a=document.querySelector('aside#panel,[data-testid=sidebar]');
          [...a.querySelectorAll('*')].filter(d=>d.scrollHeight>d.clientHeight+50)
            .forEach(d=>d.scrollTop=d.scrollHeight);
        }""")
        page.wait_for_timeout(800)
        print(page.evaluate("""() => {
          const a=document.querySelector('aside#panel,[data-testid=sidebar]');
          return a.innerText.slice(-700);
        }"""))
        if not enable:
            r = page.evaluate("""() => {
              const lab=[...document.querySelectorAll('*')].find(e=>e.childElementCount===0&&(e.innerText||'').trim()==='Show Button');
              if(!lab) return 'no label';
              let n=lab;
              for(let i=0;i<5;i++){n=n.parentElement;
                const t=n.querySelector('[role=switch],input[type=checkbox],button[class*=oggle]');
                if(t){const on=t.getAttribute('aria-checked')==='true'||t.checked===true;
                      if(on)t.click();return 'turned '+(on?'off':'on');}}
              return 'no toggle';
            }""")
            print("toggle:", r)
        else:
            r1 = page.evaluate("""() => {
              const al=[...document.querySelectorAll('*')].find(e=>e.childElementCount===0&&(e.innerText||'').trim()==='Button Action');
              if(!al) return 'no action label';
              let n=al; for(let i=0;i<5;i++){n=n.parentElement;
                const s=n.querySelector('select'); if(s){
                  const o=[...s.options].find(o=>/checkout/i.test(o.innerText));
                  if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return 'action:'+o.innerText;}}}
              return 'no select';
            }""")
            print("action:", r1)
            page.wait_for_timeout(1500)
            r2 = page.evaluate("""(plan) => {
              const pl=[...document.querySelectorAll('*')].find(e=>e.childElementCount===0&&(e.innerText||'').trim()==='Pricing Plan');
              if(!pl) return 'no plan label';
              let n=pl; for(let i=0;i<5;i++){n=n.parentElement;
                const s=n.querySelector('select'); if(s){
                  const o=[...s.options].find(o=>o.innerText.trim()===plan);
                  if(o){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));return 'plan:'+o.innerText;}
                  return 'opts:'+[...s.options].map(o=>o.innerText).join(',');}}
              return 'no select';
            }""", plan)
            print("plan:", r2)
            ti = page.locator('input[data-name="buttonText____data____string"]')
            if ti.count():
                ti.first.fill(btn)
                print("btn:", btn)
            else:
                print("no btn input")
        back(page)
        page.locator('button[data-testid="button-publish"]').click()
        page.wait_for_timeout(6000)
        print("published")

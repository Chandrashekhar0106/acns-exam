import json, sys, os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
bank=json.load(open(ROOT+'/supabase/bank.json'))
qs=[];keys=[]
for i,q in enumerate(bank['questions'][:6]+bank['questions'][30:32]):
    qid='q%02d'%i
    qs.append({'id':qid,'exam_id':'e1','ord':i+1,'type':q['type'],'text':q['text'],'options':q.get('options'),'marks':q['marks'],'topic':q['topic']})
    keys.append({'question_id':qid,'correct_option':q.get('key'),'rubric':q.get('rubric')})
attempts=[{'id':'a1','exam_id':'e1','user_id':'u-cand','status':'in_progress','started_at':'2026-12-12T08:30:00Z','last_activity':'2026-12-12T08:45:00Z','q_order':[q['id'] for q in qs]}]
answers=[{'attempt_id':'a1','question_id':'q00','value':'1','justification':'Mean is pulled up by the few huge transfers; median is robust.'},{'attempt_id':'a1','question_id':'q01','value':'1'},{'attempt_id':'a1','question_id':'q06','value':'(a) Median and IQR because the data is right-skewed...'}]
violations=[{'id':1,'attempt_id':'a1','type':'Tab hidden / switched away','detail':'','at':'2026-12-12T08:35:00Z'},{'id':2,'attempt_id':'a1','type':'Paste attempt','detail':'','at':'2026-12-12T08:40:00Z'}]
mock=open(ROOT+'/test/mock_supabase.js').read()
def run(page,name,role,path,vp,tab=None,click=None,pre=None):
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.route('**/supabase.min.js',lambda r:r.fulfill(body='',content_type='application/javascript'))
    page.route('**/fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    page.add_init_script('window.__MOCK__='+json.dumps({'role':role,'questions':qs,'keys':keys,'attempts':attempts,'answers':answers,'violations':violations})+';'+mock)
    if pre: page.add_init_script(pre)
    page.set_viewport_size({'width':vp[0],'height':vp[1]})
    page.goto('file://'+ROOT+'/'+path); page.wait_for_timeout(800)
    if tab: page.click(f'.tabs button[data-tab={tab}]'); page.wait_for_timeout(400)
    if click: page.click(click); page.wait_for_timeout(600)
    page.screenshot(path=ROOT+f'/test/shot_{name}.png')
    print(name, 'ERRORS:' if errors else 'ok', errors[:3])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=b.new_context(device_scale_factor=1.5)
    for args in [
        ('login','none','index.html',(1280,800)),
        ('exam_intro','trainee','exam.html',(1280,900)),
        ('exam_mobile','trainee','exam.html',(390,844)),
        ('admin_control','admin','admin.html',(1280,900)),
        ('admin_bank','admin','admin.html',(1280,900),'questions'),
        ('admin_paper','admin','admin.html',(1280,1000),'paper'),
        ('admin_monitor','admin','admin.html',(1280,900),'monitor','.attcard'),
        ('admin_grading','admin','admin.html',(1280,1100),'grading'),
        ('admin_mobile','admin','admin.html',(390,844),'monitor','.attcard'),
    ]:
        pg=ctx.new_page()
        pre=None
        if args[0]=='login': pre="window.__NOREDIRECT__=1"
        run(pg,*args) if len(args)>4 else run(pg,*args)
        pg.close()
    b.close()

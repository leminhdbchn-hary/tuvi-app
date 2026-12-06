import re, json
L = open('/tmp/claude-0/t.txt', encoding='utf-8').read().split('\n')
def paras(lines):
    out=[]; cur=''
    for ln in lines:
        if not ln.strip(): continue
        s=ln.strip()
        if re.fullmatch(r'\d{1,4}', s): continue
        if 'Bản dịch tự động' in s: continue
        starts = ln[:1].isspace() or s[0] in '▲△◇☆'
        if starts and cur:
            out.append(cur); cur=s
        else:
            cur = (cur+' '+s) if cur else s
    if cur: out.append(cur)
    return [re.sub(r'\s+',' ',p) for p in out]

def find(pat, start, end=None):
    for i in range(start, end or len(L)):
        if re.search(pat, L[i]): return i
    return None

# ---------- Chapter 8 ----------
c8s, c9s, c10s = 6720, 18440, 26795
star_hdr = [i for i in range(c8s, c9s) if re.match(r'\s*☆\s*(\d[\d ]*|B)\s*,', L[i])]
MAIN=['tuvi','thienco','thaiduong','vukhuc','thiendong','liemtrinh','thienphu','thaiam','thamlang','cumon','thientuong','thienluong','thatsat','phaquan','vochinhdieu']
BR = [(0,r'\b(tý|tí)\b|\btử cung'),(1,r'\bsửu\b'),(2,r'\bdần\b'),(3,r'\b(mão|mẹo)\b'),(4,r'\b(thìn|thần)\b'),(5,r'\b(tị|tỵ)\b'),(6,r'\bngọ\b'),(7,r'\b(mùi|vị)\b'),(8,r'\bthân\b'),(9,r'\bdậu\b'),(10,r'\b(tuất|thú)\b'),(11,r'\bhợi\b')]
def branches_of(p):
    head = re.split(r',(?=\S)', p[1:], maxsplit=1)[0][:40].lower()
    if 'hóa' in head[:12]: return []
    return [b for b,rx in BR if re.search(rx, head)]
menh={}
for n,i in enumerate(star_hdr):
    j = star_hdr[n+1] if n+1<len(star_hdr) else c9s
    num = n+1
    title = L[i].strip().lstrip('☆').strip()
    ps = paras(L[i+1:j])
    if num<=15:
        key=MAIN[num-1]
        sections=[]; blocks=[]; curblk=None
        for p in ps:
            if p.startswith('▲'):
                m=re.match(r'▲\s*([^:：]{1,40})[:：]', p)
                t = m.group(1).strip() if m else ''
                sections.append({'t':t,'p':[p[1:].strip()]}); curblk=None
                continue
            if p.startswith('△'):
                bs=branches_of(p)
                if bs:
                    curblk={'b':bs,'p':[p[1:].strip()]}; blocks.append(curblk); 
                    if sections: sections[-1].setdefault('hasBranches',True)
                    continue
            if curblk is not None and not p.startswith('▲'):
                curblk['p'].append(p.lstrip('△').strip()); continue
            if not sections: sections.append({'t':'Tổng luận','p':[]})
            sections[-1]['p'].append(p.lstrip('△').strip())
        # drop sections that only held header of branch part
        menh[key]={'title':title,'sections':sections,'blocks':blocks}
    else:
        gn=int(re.match(r'(\d[\d ]*)',title).group(1).replace(' ',''));menh['g%d'%gn]={'title':title,'p':ps}
# ---------- Chapter 9 ----------
PAL={'huynh đệ':'huynhde','phu thê':'phuthe','tử nữ':'tutuc','tài bạch':'taibach','tật ách':'tatach','thiên di':'thiendi','nô bộc':'nobboc','quan lộc':'quanloc','điền trạch':'dientrach','phúc đức':'phucduc','phụ mẫu':'phumau'}
pal_hdr=[]
for i in range(c9s, c10s):
    m=re.match(r'\s{10,}Tiết\s.*cung\s+(huynh đệ|phu thê|tử nữ|tài bạch|tật ách|thiên di|nô bộc|quan lộc|điền trạch|phúc đức|phụ mẫu)', L[i])
    if m: pal_hdr.append((i,PAL[m.group(1)]))
cung={}
for n,(i,key) in enumerate(pal_hdr):
    j = pal_hdr[n+1][0] if n+1<len(pal_hdr) else c10s
    sh=[k for k in range(i,j) if re.match(r'\s*☆\s*(\d[\d ]*|B)\s*,', L[k])]
    intro=paras(L[i+1:sh[0]]) if sh else paras(L[i+1:j])
    stars={}
    for m_,k in enumerate(sh):
        e = sh[m_+1] if m_+1<len(sh) else j
        num=L[k].strip().lstrip('☆').strip().split(',')[0].replace(' ','')
        num = 13 if num=='B' else int(num)
        if 1<=num<=15: stars[MAIN[num-1]]=paras(L[k+1:e])
    cung[key.replace('nobboc','nobboc')]={'intro':intro,'stars':stars}
print({k:len(v['stars']) for k,v in cung.items()})
print([ (k,len(v.get('blocks',[]))) for k,v in menh.items() if 'blocks' in v])
# ---------- Library: chapters ----------
chap=[i-1 for i in [320,813,2392,2601,2746,3039,6393,6630,18440,27090,29783,30610,31248,31461,37579,39422]]
lib=[]
pre = paras(L[0:chap[0]])
lib.append({'t':'Lời nói đầu & mục lục','p':pre})
for n,i in enumerate(chap):
    j = chap[n+1] if n+1<len(chap) else len(L)
    lib.append({'t':L[i].strip(),'p':paras(L[i+1:j])})
print([ (x['t'][:50],len(x['p'])) for x in lib])
import os
os.makedirs('/tmp/claude-0/app/data',exist_ok=True)
for name,obj in [('menh',menh),('cung',cung),('libtv',lib)]:
    s=json.dumps(obj,ensure_ascii=False,separators=(',',':'))
    open(f'/tmp/claude-0/app/data/{name}.json','w').write(s); print(name,len(s))

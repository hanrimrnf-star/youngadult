// 메인 페이지와 관리자 페이지가 함께 쓰는 playlist.txt 읽기·쓰기
const vid=l=>(String(l||'').match(/(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})/)||[])[1]||'';
const day=d=>{const[,m,n]=d.split('-');return `${+m}월 ${+n}일`};
const todayKST=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Seoul'});
function parse(text){
  const out=[];
  for(const raw of text.split(/\r?\n/)){
    const line=raw.trim();
    if(!line||line[0]==='#')continue;
    const d=line.match(/^(\d{4})[-./]\s*(\d{1,2})[-./]\s*(\d{1,2})\.?$/);
    if(d){out.push({date:[d[1],d[2].padStart(2,'0'),d[3].padStart(2,'0')].join('-'),songs:[]});continue}
    if(!out.length)continue;
    const p=line.split('|').map(x=>x.trim()),k=p.findIndex(x=>vid(x));
    if(k<0)continue;
    const link=p.splice(k,1)[0];
    out[out.length-1].songs.push({title:p[0]||'',artist:p[1]||'',id:vid(link),note:p.slice(2).join(' | ').replace(/\s*<br>\s*/g,'\n')});
  }
  return out.filter(x=>x.songs.length).sort((a,b)=>b.date.localeCompare(a.date));
}
function serialize(weeks,old){
  const head=[];
  for(const l of old.split(/\r?\n/)){if(l.trim()&&l.trim()[0]!=='#')break;head.push(l)}
  const c=(s,br)=>String(s||'').trim().replace(/\|/g,'/').replace(/\s*\n\s*/g,br);
  return head.join('\n').trimEnd()+'\n\n'+[...weeks].sort((a,b)=>b.date.localeCompare(a.date)).map(w=>
    w.date+'\n'+w.songs.map(s=>[c(s.title,' ').replace(/^#+/,''),c(s.artist,' '),'https://youtu.be/'+s.id,c(s.note,' <br> ')].join(' | ').replace(/ \| $/,'')).join('\n')).join('\n\n')+'\n';
}
// 시안 폴더에서도 플레이리스트는 원래 파일을 함께 쓴다
const PREVIEW=location.pathname.includes('/preview/');
const PLAY_URL=(PREVIEW?'../':'')+'playlist.txt',NEWS_URL='news.json',DIR=PREVIEW?'preview/':'';

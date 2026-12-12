import fs from 'fs';
import {L,names,brief} from './lines_en.mjs';
const lines={},notes={},max={};
for(const [id,v] of Object.entries(L)){
  if(!/^[a-z0-9_]+(\.[a-z0-9_]+)*$/.test(id))throw new Error('bad id '+id);
  if(Array.isArray(v)){lines[id]=v[0];if(v[1])notes[id]=v[1];if(v[2])max[id]=v[2]}else lines[id]=v;
}
// the game also reads attitude variants such as ops.intro_bitter; they must be complete or absent per base line
const js=fs.readFileSync('build/game.js','utf8');
const used=new Set((js.match(/'[a-z][a-z_0-9]*\.[a-z0-9_.]*[a-z0-9_]'/g)||[]).map(s=>s.slice(1,-1)));
const skipPrefix=/^(m_|u_|i_|g_|h_|r_|p\d|c_|d_|w_)/;
const missing=[...used].filter(id=>!lines[id]&&!skipPrefix.test(id)&&!/\.(js|html|jpg|png|mjs)$/.test(id));
const extraIds=(process.env.EXTRA_IDS||'').split(/\s+/).filter(Boolean).filter(id=>!lines[id]);
if(missing.length||extraIds.length){console.log('MISSING '+(missing.length+extraIds.length)+':\n'+missing.concat(extraIds).join('\n'))}
const payload={version:1,source:'en',lines};
if(Object.keys(notes).length)payload.notes=notes;
if(Object.keys(max).length)payload.max=max;
payload.names=names;payload.brief=brief;
const json=JSON.stringify(payload).replace(/</g,'\\u003c');
const head=fs.readFileSync('shell_head.html','utf8');
if(!head.includes('<!--LINES-->'))throw new Error('no LINES marker');
const out=head.replace('<!--LINES-->',()=>'<script type="application/json" id="game-lines">'+json+'</script>')+js+'}\n</script>\n</body>\n</html>\n';
fs.writeFileSync('build/valley-lift.html',out);
fs.writeFileSync('build/lines.json',JSON.stringify(payload,null,1));
console.log('lines',Object.keys(lines).length,'used literal',used.size,'bytes',out.length);

const glc=$('gl'),hc=$('hud'),hx=hc.getContext('2d');
const gl=glc.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance'});
try{setLang(pickLang())}catch(e){setLang('en')}
function showErr(h,p){const c=$('nogl');c.querySelector('h2').textContent=t(h);c.querySelector('p').textContent=p;c.classList.remove('hidden')}
if(!gl){showErr('m.no_gl_title',t('m.no_gl_text'));throw new Error('no webgl2')}
const EXT_CBF=gl.getExtension('EXT_color_buffer_float'),EXT_CBH=EXT_CBF?null:gl.getExtension('EXT_color_buffer_half_float');
gl.getExtension('OES_texture_float_linear');
const HDR=!!(EXT_CBF||EXT_CBH),OS=HDR?1:.125;
function glFail(msg){showErr('m.gfx_error',msg);throw new Error(msg)}

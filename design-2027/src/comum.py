# Funções partilhadas: encontra o ffmpeg do sistema ou o do pacote imageio-ffmpeg, e o navegador para desenhar as imagens
import glob,os,re,shutil,subprocess
def ffmpeg():
    e=shutil.which('ffmpeg')
    if e:return e
    try:
        import imageio_ffmpeg;return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:raise SystemExit('Falta o ffmpeg. Corre: python -m pip install imageio-ffmpeg')
def ff(*a):return subprocess.run([ffmpeg(),'-y','-v','error',*map(str,a)],check=True,capture_output=True).stdout
def mede(f):
    "devolve (volume em LUFS, pico em dB)"
    r=subprocess.run([ffmpeg(),'-hide_banner','-i',str(f),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='replace').stderr.split('Summary')[-1]
    return tuple(float(re.search(k+r'\s*(-?[\d.]+|-inf)',r)[1]) for k in('I:','Peak:'))
def navegador(p):
    "o Chromium do Playwright; se não houver, um já instalado, o Chrome ou o Edge"
    arg=['--allow-file-access-from-files'];ops=[{}]
    raiz=os.environ.get('PLAYWRIGHT_BROWSERS_PATH') or '/opt/pw-browsers'
    ops+=[{'executable_path':x} for x in sorted(glob.glob(raiz+'/chromium*/**/*',recursive=True),reverse=True) if os.path.isfile(x) and os.path.basename(x) in('headless_shell','chrome-headless-shell','chrome')]
    ops+=[{'channel':'chrome'},{'channel':'msedge'}];erro=None
    for o in ops:
        try:return p.chromium.launch(args=arg,**o)
        except Exception as e:erro=e
    raise SystemExit('Falta o navegador. Corre: python -m playwright install chromium\n'+str(erro)[:300])

# generate voice lines with edge-tts, fit each into its slot
import json, asyncio, subprocess, os
import edge_tts
tl = json.load(open('timeline.json'))
VOICE = {'narrator': ('zh-CN-YunxiNeural', '-5%', '-4Hz'), 'devil': ('zh-CN-YunxiaNeural', '+0%', '+6Hz')}
os.makedirs('audio', exist_ok=True)
async def one(l):
    v, rate, pitch = VOICE[l['voice']]
    raw = f"audio/{l['id']}_raw.mp3"
    await edge_tts.Communicate(l['text'], v, rate=rate, pitch=pitch).save(raw)
    dur = float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',raw]))
    slot = (l['to'] - l['from']) / tl['fps']
    tempo = max(1.0, dur / (slot - 0.1))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af',f'atempo={min(tempo,1.6):.3f}','-ar','48000','-ac','2',f"audio/{l['id']}.wav"],check=True)
    print(l['id'], f'{dur:.2f}s slot {slot:.2f}s tempo {tempo:.2f}')
async def main():
    await asyncio.gather(*[one(l) for l in tl['lines']])
asyncio.run(main())

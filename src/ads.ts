/**
 * Web build uses safe demo placements. AdMob is a native mobile SDK, not a browser
 * JavaScript API. Replace this adapter with Google Mobile Ads via Capacitor for APK.
 */
export class AdManager {
  private clears=0;
  banner(container:HTMLElement){container.innerHTML='<div class="ad-placeholder"><span>ADVERTISEMENT</span><b>Ad placement · 320 × 50</b></div>';}
  async interstitial():Promise<void>{this.clears++;if(this.clears%4===0)await this.demo('Interstitial');}
  async rewarded(kind='Reward'):Promise<boolean>{return this.demo(`Rewarded ${kind}`);}
  private demo(label:string):Promise<boolean>{return new Promise(resolve=>{
    const layer=document.createElement('div');layer.className='modal-backdrop';
    layer.innerHTML=`<div class="modal ad-modal"><div class="eyebrow">DEMO AD UNIT</div><h2>${label}</h2><p>Test placement only. Native AdMob integration is documented in README.</p><button class="primary">Continue</button></div>`;
    layer.querySelector('button')!.addEventListener('click',()=>{layer.remove();resolve(true);});document.body.append(layer);
  });}
}

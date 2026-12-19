import{n as e,t}from"./_virtual_mf___mfe_internal__vis2Shutter__mf_owner__151060682554360__loadShare__shared-BCidAc6H.js";var n=`
.shutter-control {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 12px;
    border: 1px solid var(--shutter-divider);
    border-radius: 14px;
    background: var(--shutter-paper);
    color: var(--shutter-text);
    box-shadow: var(--shutter-shadow);
    font-family: Roboto, Arial, sans-serif;
}
.shutter-control__title {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.4;
    max-width: 100%;
    min-height: 0;
    overflow: hidden;
    text-overflow: ellipsis;
}
.shutter-control__actions { display: flex; flex: 1; min-height: 0; gap: 6px; align-items: flex-start; }
.shutter-control__button {
    display: flex;
    flex: 1;
    min-width: 0;
    height: 30px;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    border-radius: 9px;
    color: var(--shutter-text);
    background: rgba(128, 128, 128, 0.07);
    background: color-mix(in srgb, var(--shutter-text-primary) 7%, transparent);
    cursor: pointer;
    transition: opacity 150ms ease, transform 100ms ease;
}
.shutter-control__button:active:not(:disabled) { transform: scale(0.94); }
.shutter-control__button:focus-visible { outline: 2px solid var(--shutter-accent); outline-offset: -3px; }
.shutter-control__button:disabled { opacity: 0.4; cursor: default; }
.shutter-control__icon { width: 20px; height: 20px; max-width: 65%; max-height: 65%; }
.shutter-control__position {
    position: relative;
    display: flex;
    flex: 1;
    min-width: 0;
    height: 30px;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    border: 1px solid var(--shutter-divider);
    border-radius: 9px;
    box-sizing: border-box;
    background: var(--shutter-paper);
    font-size: 13px;
    font-variant-numeric: tabular-nums;
}
.shutter-control__position-fill {
    position: absolute;
    inset: 0 0 auto;
    background: var(--shutter-accent);
    opacity: 0.2;
}
.shutter-control__position-edge {
    position: absolute;
    inset: auto 0 0;
    height: 2px;
    background: var(--shutter-accent);
}
.shutter-control__position-value { position: relative; }
.shutter-dialog-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    box-sizing: border-box;
    background: rgba(0, 0, 0, 0.48);
}
.shutter-dialog {
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
    padding: 20px;
    border: 1px solid var(--shutter-divider);
    border-radius: 14px;
    background: var(--shutter-paper);
    color: var(--shutter-text-primary);
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.28);
    overflow: auto;
}
.shutter-dialog__header { display: flex; align-items: center; gap: 12px; }
.shutter-dialog__title { flex: 1; min-width: 0; font-size: 18px; font-weight: 500; overflow-wrap: anywhere; }
.shutter-dialog__close {
    width: 36px;
    height: 36px;
    border: 0;
    border-radius: 9px;
    background: color-mix(in srgb, var(--shutter-text-primary) 7%, transparent);
    color: var(--shutter-text);
    font: inherit;
    font-size: 22px;
    cursor: pointer;
}
.shutter-dialog__blind { display: flex; flex: 1; min-height: 0; gap: 12px; }
.shutter-dialog__window {
    position: relative;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    border: 1px solid var(--shutter-divider);
    border-radius: 8px;
    background: var(--shutter-window);
    touch-action: none;
    cursor: crosshair;
}
.shutter-dialog__window:focus-visible { outline: 2px solid var(--shutter-accent); outline-offset: 2px; }
.shutter-dialog__curtain {
    position: absolute;
    inset: 0 0 auto;
    background: repeating-linear-gradient(to bottom, transparent 0, transparent 4.5px, var(--shutter-slat) 4.5px, var(--shutter-slat) 6px);
    transition: height 350ms ease;
}
.shutter-dialog__edge {
    position: absolute;
    left: 0;
    right: 0;
    height: 2px;
    background: var(--shutter-accent);
    box-shadow: 0 0 5px color-mix(in srgb, var(--shutter-accent) 45%, transparent);
    transition: top 350ms ease;
}
.shutter-dialog__value {
    position: absolute;
    inset: auto 0 10px;
    display: flex;
    justify-content: center;
    font-size: 22px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: var(--shutter-text-primary);
}
.shutter-dialog__buttons { display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.shutter-dialog__buttons .shutter-control__button { flex: 0 0 30px; width: 30px; }
@media (prefers-reduced-motion: reduce) { .shutter-control__button { transition: none; } }
`,r=class r extends window.visRxWidget{constructor(e){super(e),this.pressTimer=null,this.longPressTriggered=!1,this.positionPointerId=null,this.handleDialogKeyDown=this.handleDialogKeyDown.bind(this)}static getWidgetInfo(){return{id:`tplShutterUpDown`,visSet:`vis-2-widgets-shutter`,visSetLabel:`shutter_set`,visName:`Shutter`,visDefaultStyle:{width:244,height:120},visDefaultGrid:{columns:6,rows:2},visAttrs:[{name:`common`,fields:[{name:`widgetTitle`,type:`text`,label:`shutter_title`},{name:`titleWidth`,type:`dimension`,label:`shutter_title_width`},{name:`titleHeight`,type:`dimension`,label:`shutter_title_height`},{name:`titleFontSize`,type:`dimension`,label:`shutter_title_font_size`},{name:`upWidth`,type:`dimension`,label:`shutter_up_width`},{name:`upHeight`,type:`dimension`,label:`shutter_up_height`},{name:`downWidth`,type:`dimension`,label:`shutter_down_width`},{name:`downHeight`,type:`dimension`,label:`shutter_down_height`},{name:`positionWidth`,type:`dimension`,label:`shutter_position_width`},{name:`positionHeight`,type:`dimension`,label:`shutter_position_height`},{name:`positionId`,type:`id`,label:`shutter_position_id`,noInit:!0},{name:`actualId`,type:`id`,label:`shutter_actual_id`,noInit:!0},{name:`upId`,type:`id`,label:`shutter_up_id`,noInit:!0,noSubscribe:!0},{name:`stopId`,type:`id`,label:`shutter_stop_id`,noInit:!0,noSubscribe:!0},{name:`downId`,type:`id`,label:`shutter_down_id`,noInit:!0,noSubscribe:!0},{name:`min`,type:`number`,label:`shutter_min`,default:0},{name:`max`,type:`number`,label:`shutter_max`,default:100},{name:`inverted`,type:`checkbox`,label:`shutter_inverted`},{name:`longPressMs`,type:`number`,label:`shutter_long_press`,default:700,min:200,max:1e4,step:100},{name:`dialogWidth`,type:`dimension`,label:`shutter_dialog_width`,default:`560px`},{name:`dialogHeight`,type:`dimension`,label:`shutter_dialog_height`,default:`360px`}]}]}}getWidgetInfo(){return r.getWidgetInfo()}async sendCommand(e){if(e&&!this.props.editMode)try{await this.props.context.socket.setState(e,!0)}catch(e){console.error(`Shutter command failed:`,e)}}componentDidMount(){super.componentDidMount(),document.addEventListener(`keydown`,this.handleDialogKeyDown)}componentDidUpdate(e,t){var n,r,i,a,o;(n=super.componentDidUpdate)==null||n.call(this,e,t);let s=((r=this.state.rxData)==null?void 0:r.actualId)||((i=this.state.rxData)==null?void 0:i.positionId),c=s?`${s}.val`:null;c&&this.state.dialogPosition!==null&&((a=t.values)==null||(a=a[c])==null?void 0:a.val)!==((o=this.state.values)==null||(o=o[c])==null?void 0:o.val)&&this.setState({dialogPosition:null})}componentWillUnmount(){this.clearPressTimer(),document.removeEventListener(`keydown`,this.handleDialogKeyDown),super.componentWillUnmount()}clearPressTimer(){this.pressTimer!==null&&(clearTimeout(this.pressTimer),this.pressTimer=null)}handleDialogKeyDown(e){e.key===`Escape`&&this.state.dialogOpen&&this.setState({dialogOpen:!1})}beginPress(e,t,n){var r,i;this.props.editMode||(e.stopPropagation(),(e.button===void 0||e.button===0)&&(this.clearPressTimer(),this.longPressTriggered=!1,this.triggerElement=e.currentTarget,(r=(i=e.currentTarget).setPointerCapture)==null||r.call(i,e.pointerId),this.pressTimer=setTimeout(()=>{this.pressTimer=null,this.longPressTriggered=!0,this.setState({dialogOpen:!0})},n),this.pendingCommand=t))}endPress(e){if(this.props.editMode)return;e.stopPropagation();let t=this.pressTimer!==null&&!this.longPressTriggered;this.clearPressTimer(),t&&this.sendCommand(this.pendingCommand),this.pendingCommand=null}cancelPress(e){this.props.editMode||(e.stopPropagation(),this.clearPressTimer(),this.pendingCommand=null)}closeDialog(){this.positionPointerId=null,this.setState({dialogOpen:!1,dialogPosition:null},()=>{var e;return(e=this.triggerElement)==null?void 0:e.focus()})}getPositionFromPointer(e,t,n,r,i){let a=t.getBoundingClientRect();if(!a.height)return n;let o=1-Math.max(0,Math.min(1,(e.clientY-a.top)/a.height));return n+(i?1-o:o)*(r-n)}handlePositionPointerDown(e,t){var n,r;if(this.props.editMode||!t.positionId)return;e.preventDefault(),this.positionPointerId=e.pointerId,(n=(r=e.currentTarget).setPointerCapture)==null||n.call(r,e.pointerId);let i=Number.isFinite(Number(t.min))?Number(t.min):0,a=Number.isFinite(Number(t.max))&&Number(t.max)!==i?Number(t.max):100,o=t.inverted===!0||t.inverted===`true`;this.setState({dialogPosition:this.getPositionFromPointer(e,e.currentTarget,i,a,o)})}handlePositionPointerMove(e,t){if(this.positionPointerId!==e.pointerId)return;let n=Number.isFinite(Number(t.min))?Number(t.min):0,r=Number.isFinite(Number(t.max))&&Number(t.max)!==n?Number(t.max):100,i=t.inverted===!0||t.inverted===`true`;this.setState({dialogPosition:this.getPositionFromPointer(e,e.currentTarget,n,r,i)})}async sendPosition(e,t){if(e&&!this.props.editMode&&Number.isFinite(t))try{await this.props.context.socket.setState(e,t)}catch(e){console.error(`Shutter position command failed:`,e)}}handlePositionPointerUp(e,t){if(this.positionPointerId!==e.pointerId)return;this.positionPointerId=null;let n=Number.isFinite(Number(t.min))?Number(t.min):0,r=Number.isFinite(Number(t.max))&&Number(t.max)!==n?Number(t.max):100,i=t.inverted===!0||t.inverted===`true`,a=this.getPositionFromPointer(e,e.currentTarget,n,r,i);this.setState({dialogPosition:a}),this.sendPosition(t.positionId,a)}handlePositionKeyDown(e,t){var n;if(this.props.editMode||!t.positionId)return;let r=Number.isFinite(Number(t.min))?Number(t.min):0,i=Number.isFinite(Number(t.max))&&Number(t.max)!==r?Number(t.max):100,a=t.actualId||t.positionId,o=Number(this.state.dialogPosition??((n=this.state.values)==null?void 0:n[`${a}.val`])),s=Number.isFinite(o)?o:r,c=Math.abs(i-r)/100||1,l;if(e.key===`ArrowUp`||e.key===`ArrowRight`)l=Math.min(i,s+c);else if(e.key===`ArrowDown`||e.key===`ArrowLeft`)l=Math.max(r,s-c);else if(e.key===`Home`)l=r;else if(e.key===`End`)l=i;else return;e.preventDefault(),this.setState({dialogPosition:l}),this.sendPosition(t.positionId,l)}getOpenPercent(e,t){let n=Number.isFinite(Number(e.min))?Number(e.min):0,r=Number.isFinite(Number(e.max))&&Number(e.max)!==n?Number(e.max):100;if(t==null||t===``||!Number.isFinite(Number(t)))return null;let i=Math.max(0,Math.min(1,(Number(t)-n)/(r-n))),a=e.inverted===!0||e.inverted===`true`;return Math.round((a?1-i:i)*100)}renderDialog(n,i,a){var o,s,c,l,u,d,f;if(!this.state.dialogOpen||typeof document>`u`)return null;let{positionId:p,actualId:m,widgetTitle:h,dialogWidth:g,dialogHeight:_}=n,{upId:v,stopId:y,downId:b}=a,x=m||p,S=x?(o=this.state.values)==null?void 0:o[`${x}.val`]:void 0,C=this.state.dialogPosition??(S==null||S===``?NaN:Number(S)),w=Number.isFinite(Number(n.min))?Number(n.min):0,T=Number.isFinite(Number(n.max))&&Number(n.max)!==w?Number(n.max):100,E=this.getOpenPercent(n,C),D=E===null?0:100-E,O=(t,n,i)=>e.createElement(`button`,{type:`button`,className:`shutter-control__button`,"aria-label":r.t(n),title:r.t(n),disabled:!t,onClick:()=>void this.sendCommand(t)},e.createElement(`svg`,{className:`shutter-control__icon`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:2.2,strokeLinecap:`round`,strokeLinejoin:`round`,"aria-hidden":!0},e.createElement(`path`,{d:i})));return t(e.createElement(`div`,{className:`shutter-dialog-backdrop`,role:`presentation`,onMouseDown:e=>{e.target===e.currentTarget&&this.closeDialog()},style:{"--shutter-paper":(i==null||(s=i.background)==null?void 0:s.paper)||`#fff`,"--shutter-text":(i==null||(c=i.text)==null?void 0:c.secondary)||`#555`,"--shutter-text-primary":(i==null||(l=i.text)==null?void 0:l.primary)||`#222`,"--shutter-divider":(i==null?void 0:i.divider)||`rgba(0, 0, 0, 0.12)`,"--shutter-accent":(i==null||(u=i.primary)==null?void 0:u.main)||`#1976d2`,"--shutter-window":(i==null||(d=i.background)==null?void 0:d.default)||`#f4f6f8`,"--shutter-slat":(i==null||(f=i.text)==null?void 0:f.disabled)||`rgba(0, 0, 0, 0.35)`,fontFamily:`Roboto, Arial, sans-serif`}},e.createElement(`section`,{className:`shutter-dialog`,role:`dialog`,"aria-modal":!0,"aria-labelledby":`shutter-dialog-title`,onMouseDown:e=>e.stopPropagation(),style:{width:g||`560px`,height:_||`360px`,maxWidth:`100%`,maxHeight:`100%`}},e.createElement(`header`,{className:`shutter-dialog__header`},e.createElement(`div`,{id:`shutter-dialog-title`,className:`shutter-dialog__title`},h||r.t(`shutter_set`)),e.createElement(`button`,{type:`button`,className:`shutter-dialog__close`,"aria-label":r.t(`shutter_close_dialog`),autoFocus:!0,onClick:()=>this.closeDialog()},`×`)),e.createElement(`div`,{className:`shutter-dialog__blind`},e.createElement(`div`,{className:`shutter-dialog__window`,role:`slider`,tabIndex:p&&!this.props.editMode?0:-1,"aria-label":r.t(`shutter_position_control`),"aria-valuemin":w,"aria-valuemax":T,"aria-valuenow":Number.isFinite(C)?C:void 0,"aria-valuetext":E===null?r.t(`shutter_position_unknown`):`${E}% ${r.t(`shutter_open`)}`,"aria-disabled":!p||this.props.editMode,onPointerDown:e=>this.handlePositionPointerDown(e,n),onPointerMove:e=>this.handlePositionPointerMove(e,n),onPointerUp:e=>this.handlePositionPointerUp(e,n),onPointerCancel:e=>{this.positionPointerId===e.pointerId&&(this.positionPointerId=null,this.setState({dialogPosition:null}))},onKeyDown:e=>this.handlePositionKeyDown(e,n)},e.createElement(`div`,{className:`shutter-dialog__curtain`,style:{height:`${D}%`}}),e.createElement(`div`,{className:`shutter-dialog__edge`,style:{top:`calc(${D}% - 1px)`}}),e.createElement(`div`,{className:`shutter-dialog__value`},E===null?`--`:`${E} %`)),e.createElement(`div`,{className:`shutter-dialog__buttons`},O(v,`shutter_up`,`M12 19V5 M6 11l6-6 6 6`),O(y,`shutter_stop`,`M5 5h14v14H5z`),O(b,`shutter_down`,`M12 5v14 M6 13l6 6 6-6`))))),document.body)}renderWidgetBody(t){var i,a,o,s,c,l;super.renderWidgetBody(t);let u=this.state.rxData||{},{upId:d,stopId:f,downId:p,widgetTitle:m,titleWidth:h,titleHeight:g,titleFontSize:_,upWidth:v,upHeight:y,downWidth:b,downHeight:x,positionWidth:S,positionHeight:C,longPressMs:w}=u,T=(i=this.props.context.theme)==null?void 0:i.palette,E=u.actualId||u.positionId,D=this.getOpenPercent(u,E?(a=this.state.values)==null?void 0:a[`${E}.val`]:void 0),O=(t,n,i,a,o)=>e.createElement(`button`,{type:`button`,className:`shutter-control__button`,style:{flex:a?`0 0 ${a}`:void 0,height:o||void 0},"aria-label":r.t(n),title:r.t(n),disabled:!t,onPointerDown:e=>this.beginPress(e,t,Math.min(1e4,Math.max(200,Number(w)||700))),onPointerUp:e=>this.endPress(e),onPointerCancel:e=>this.cancelPress(e),onClick:e=>{e.stopPropagation(),e.detail===0&&this.sendCommand(t)}},e.createElement(`svg`,{className:`shutter-control__icon`,viewBox:`0 0 24 24`,fill:`none`,stroke:`currentColor`,strokeWidth:2.2,strokeLinecap:`round`,strokeLinejoin:`round`,"aria-hidden":!0},e.createElement(`path`,{d:i})));return e.createElement(`div`,{className:`shutter-control`,onPointerDown:e=>{var t,n;(t=(n=e.target).closest)!=null&&t.call(n,`button, .shutter-dialog`)||this.beginPress(e,null,Math.min(1e4,Math.max(200,Number(w)||700)))},onPointerUp:e=>{var t,n;(t=(n=e.target).closest)!=null&&t.call(n,`button, .shutter-dialog`)||this.endPress(e)},onPointerCancel:e=>{var t,n;(t=(n=e.target).closest)!=null&&t.call(n,`button, .shutter-dialog`)||this.cancelPress(e)},style:{"--shutter-paper":(T==null||(o=T.background)==null?void 0:o.paper)||`#fff`,"--shutter-text":(T==null||(s=T.text)==null?void 0:s.secondary)||`#555`,"--shutter-text-primary":(T==null||(c=T.text)==null?void 0:c.primary)||`#222`,"--shutter-divider":(T==null?void 0:T.divider)||`rgba(0, 0, 0, 0.12)`,"--shutter-accent":(T==null||(l=T.primary)==null?void 0:l.main)||`#1976d2`,"--shutter-shadow":(T==null?void 0:T.mode)===`dark`?`inset 0 1px 0 rgba(255, 255, 255, 0.04)`:`0 1px 2px rgba(16, 24, 40, 0.06)`}},e.createElement(`style`,null,n),e.createElement(`div`,{className:`shutter-control__title`,style:{width:h||void 0,height:g||void 0,fontSize:_||void 0},title:m||r.t(`shutter_set`)},m||r.t(`shutter_set`)),e.createElement(`div`,{className:`shutter-control__actions`},O(d,`shutter_up`,`M12 19V5 M6 11l6-6 6 6`,v,y),e.createElement(`div`,{className:`shutter-control__position`,role:`img`,"aria-label":D===null?r.t(`shutter_position_unknown`):`${D}% ${r.t(`shutter_open`)}`,style:{flex:S?`0 0 ${S}`:void 0,height:C||void 0}},D===null?null:e.createElement(`div`,{className:`shutter-control__position-fill`,style:{height:`${100-D}%`}}),D===null?null:e.createElement(`div`,{className:`shutter-control__position-edge`,style:{top:`${100-D}%`}}),e.createElement(`span`,{className:`shutter-control__position-value`},D===null?`--`:`${D} %`)),O(p,`shutter_down`,`M12 5v14 M6 13l6 6 6-6`,b,x)),this.renderDialog(u,T,{upId:d,stopId:f,downId:p}))}};export{r as default};
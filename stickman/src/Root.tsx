import React from 'react';
import {Composition} from 'remotion';
import {Gen} from './Engine';
import props from './props.json';
import {Slide} from './Carousel';
const total = props.scenes.reduce((a:number,s:any)=>a+s.frames,0);
export const Root: React.FC = () => (<><Composition id="Main" component={Gen} durationInFrames={total} fps={30} width={1080} height={1920} />
<Composition id="Slide" component={Slide as any} durationInFrames={1} fps={30} width={1080} height={1350} defaultProps={{role:'doctor',mood:'worried',tag:'WHAT IF',n:1,total:7,text:'x',kind:'hook'}} />\n</>);


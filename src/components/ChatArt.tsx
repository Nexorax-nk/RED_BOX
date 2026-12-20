import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { memo, useId } from 'react';

export const Glow=memo(function Glow({cube=false}:{cube?:boolean}){
  const id='glow'+useId().replace(/\W/g,'');
  return <Svg width="100%" height="100%">
    <Defs><RadialGradient id={id} cx={cube?'42%':'48%'} cy={cube?'45%':'83%'} rx="67%" ry="49%">
      <Stop offset="0" stopColor={cube?'#b5001b':'#540409'} stopOpacity={cube?.65:.87}/>
      <Stop offset=".55" stopColor="#4b0009" stopOpacity={cube?.19:.35}/>
      <Stop offset="1" stopColor="#200006" stopOpacity="0"/>
    </RadialGradient></Defs>
    <Rect width="100%" height="100%" fill={'url(#'+id+')'}/>
  </Svg>;
});

export const Cube=memo(function Cube({size}:{size:number}){
  const id='cube'+useId().replace(/\W/g,'');
  return <Svg width={size} height={size*1.13} viewBox="0 0 156 176">
    <Defs>
      <LinearGradient id={id+'top'} x1="0%" y1="68%" x2="96%" y2="24%">
        <Stop offset="0" stopColor="#ff142f"/><Stop offset=".52" stopColor="#720617"/><Stop offset="1" stopColor="#25060a"/>
      </LinearGradient>
      <LinearGradient id={id+'side'} x1="0%" y1="0%" x2="35%" y2="100%">
        <Stop offset="0" stopColor="#cc001a"/><Stop offset=".35" stopColor="#390308"/><Stop offset="1" stopColor="#100306"/>
      </LinearGradient>
      <LinearGradient id={id+'edge'} x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset="0" stopColor="#ff1931"/><Stop offset=".44" stopColor="#ff384d"/><Stop offset="1" stopColor="#940007" stopOpacity="0"/>
      </LinearGradient>
    </Defs>
    <Path d="M3 46L78 87L153 46V128Q153 133 148 136L82 173Q78 175 74 173L8 136Q3 133 3 128Z" fill={'url(#'+id+'side)'} stroke={'url(#'+id+'edge)'} strokeWidth="1.6"/>
    <Path d="M78 87L153 46V129Q153 133 148 136L78 175Z" fill="#0e0305" opacity=".56"/>
    <Path d="M5 42L74 3Q78 1 82 3L151 42Q155 45 151 48L82 87Q78 89 74 87L5 48Q1 45 5 42Z" fill={'url(#'+id+'top)'} stroke="#fa1735" strokeWidth="1.6"/>
    <Path d="M3 46L72 85Q78 88 84 85L153 46L86 87Q80 90 80 99L78 173L76 99Q76 90 70 87Z" fill={'url(#'+id+'edge)'}/>
  </Svg>;
});

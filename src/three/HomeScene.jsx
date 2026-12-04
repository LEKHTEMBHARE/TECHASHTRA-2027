import { Canvas, useFrame } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

function MorphObject({reduced}){
  const ref=useRef()
  const [hovered,setHovered]=useState(false)
  const points=useMemo(()=>{
    const positions=new Float32Array(8000*3)
    for(let i=0;i<8000;i++){
      const y=1-(i/(8000-1))*2
      const radius=Math.sqrt(1-y*y)
      const theta=i*2.399963229728653
      positions[i*3]=Math.cos(theta)*radius*1.22
      positions[i*3+1]=y*1.22
      positions[i*3+2]=Math.sin(theta)*radius*1.22
    }
    return positions
  },[])
  const geometry=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(points,3));return g},[points])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  useFrame((state,delta)=>{
    if(!ref.current)return
    const p=state.pointer
    ref.current.rotation.y=THREE.MathUtils.damp(ref.current.rotation.y,p.x*.35+(reduced?0:state.clock.elapsedTime*.12),3,delta)
    ref.current.rotation.x=THREE.MathUtils.damp(ref.current.rotation.x,p.y*-0.18,3,delta)
    const pulse=hovered?1.035:1
    const scale=THREE.MathUtils.damp(ref.current.scale.x,pulse,5,delta)
    ref.current.scale.setScalar(scale)
  })
  return <group ref={ref} onPointerOver={()=>setHovered(true)} onPointerOut={()=>setHovered(false)}>
    <points geometry={geometry}><pointsMaterial size={0.018} color="#F2B632" transparent opacity={0.9} sizeAttenuation blending={THREE.AdditiveBlending}/></points>
    <mesh><sphereGeometry args={[0.48,32,32]}/><meshBasicMaterial color="#5CE1FF" transparent opacity={0.22} blending={THREE.AdditiveBlending}/></mesh>
    <mesh rotation={[1.08,.18,.25]}><torusGeometry args={[1.55,.018,8,128]}/><meshBasicMaterial color="#5CE1FF"/></mesh>
    <mesh rotation={[.45,.7,-.2]}><torusGeometry args={[1.78,.012,8,128]}/><meshBasicMaterial color="#D7263D"/></mesh>
  </group>
}

function Scene(){const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;return <><ambientLight intensity={1.2}/><pointLight position={[3,4,5]} intensity={30} color="#F5C451"/><pointLight position={[-4,-2,3]} intensity={18} color="#22D3EE"/><MorphObject reduced={reduced}/></>}
export default function HomeScene(){
  return <Canvas dpr={[1,1.5]} camera={{position:[0,0,5],fov:42}} gl={{alpha:true,antialias:false,powerPreference:'low-power'}}><Suspense fallback={null}><Scene/></Suspense></Canvas>
}

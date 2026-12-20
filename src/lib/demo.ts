import { create } from 'zustand';
import type { Workspace } from '../components/Workspaces';
import { defaults } from '../components/Profile';

const initial = {
  projects: [] as Workspace[],
  profile: {...defaults,name:'',connected:false},
  tab:'Home',
  revision:0,
  chats:{} as Record<string,string[]>,
};

export const useDemo = create<typeof initial & {
  setProjects:(projects:Workspace[])=>void;
  setProfile:(profile:typeof defaults)=>void;
  setTab:(tab:string)=>void;
  add:(workspace:Workspace)=>void;
  append:(name:string,question:string,reply:string)=>void;
  reset:()=>void;
}>(set=>({
  ...initial,
  setProjects: projects=>set({projects}),
  setProfile: profile=>set({profile}),
  setTab: tab=>set({tab}),
  add: workspace=>set(state=>({
    projects:[workspace,...state.projects],tab:'Workspaces',revision:state.revision+1,
  })),
  append:(name,question,reply)=>set(({chats})=>({chats:{...chats,[name]:[...(Object.hasOwn(chats,name)?chats[name]:[]),question,reply]}})),
  reset:()=>set(initial),
}));

"use client";

import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useState} from "react";
import {logout,type UserInfo} from "@/lib/api";
import {Icon, WolfMark} from "./Art";
import {Options} from "./Effects";

export default function Header({user}:{user:UserInfo|null}){
  const path=usePathname(), router=useRouter();
  const [open,setOpen]=useState(false);
  const links=[["/","主菜单"],["/history","历史档案"],...(user?.role==="admin"?[["/admin/models","模型配置"],["/admin/personas","AI 人格"]]:[])];
  return <header className="mast">
    <div>
      <Link href="/" className="brand" aria-label="MASK / LIE 主菜单"><WolfMark/><strong>MASK <em>/</em> LIE</strong></Link>
      <nav aria-label="主导航" data-open={open}>{links.map(([url,label])=>
        <Link key={url} href={url} aria-current={path===url||url!=="/"&&path.startsWith(url+"/")?"page":undefined} onClick={()=>setOpen(false)}>{label}</Link>)}
        <button onClick={async()=>{await logout();router.replace("/login")}}>退出登录</button>
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <Options guide/><Options/><span className="mast-user">{user?.username}</span>
        <button className="mast-logout" aria-label="退出登录" title="退出登录" onClick={async()=>{await logout();router.replace("/login")}}><Icon name="exit"/></button>
        <button className="mast-toggle" aria-label="切换导航" aria-expanded={open} onClick={()=>setOpen(!open)}><Icon name={open?"cross":"menu"}/></button>
      </div>
    </div>
  </header>
}

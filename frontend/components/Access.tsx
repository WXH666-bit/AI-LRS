"use client";

import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {login,register} from "@/lib/api";
import Poster from "./Poster";
import {Icon} from "./Art";

export default function Access({signup=false}:{signup?:boolean}) {
  const router=useRouter();
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [show,setShow]=useState(false);
  async function submit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(busy)return;
    const data=new FormData(e.currentTarget);
    const username=String(data.get("username")).trim(), password=String(data.get("password"));
    if(signup && password!==data.get("confirm"))return setError("两次输入的密码不一致");
    setError(""); setBusy(true);
    try{
      if(signup)await register(username,password);
      await login(username,password);
      router.replace("/");
    }catch(err){
      setError(err instanceof Error?err.message:"连接失败，请检查对局服务");
      setBusy(false);
    }
  }
  return <Poster>
    <form className="access" onSubmit={submit}>
      <div className="access-head"><h2>{signup?"注册账号":"玩家登录"}</h2><b>{signup?"SIGN UP":"SIGN IN"}</b><i/></div>
      <label><Icon name="user"/><input required name="username" aria-label="用户名" placeholder={signup?"用户名 · 3 至 32 位":"用户名"} minLength={signup?3:1} maxLength={32} autoComplete="username"/></label>
      <label><Icon name="key"/><input required type={show?"text":"password"} name="password" aria-label="密码" placeholder={signup?"密码 · 至少 6 位":"密码"} minLength={signup?6:1} autoComplete={signup?"new-password":"current-password"}/>
        <button type="button" aria-pressed={show} aria-label={show?"隐藏密码":"显示密码"} onClick={()=>setShow(!show)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>{show&&<path d="M2 2L22 22"/>}</svg>
        </button>
      </label>
      {signup&&<label><Icon name="key"/><input name="confirm" type="password" required aria-label="确认密码" placeholder="确认密码" autoComplete="new-password"/></label>}
      {error&&<p role="alert">{error}</p>}
      <button type="submit" className="access-submit" disabled={busy}><Icon name="play"/>{busy?"连接中…":signup?"注册并进入":"进入牌桌"}<Icon name="arrow"/></button>
      <div className="access-link">{signup?"已有账号？":"还没有账号？"} <Link href={signup?"/login":"/register"}>{signup?"返回登录":"注册账号"}</Link></div>
    </form>
  </Poster>;
}

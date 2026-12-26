import {RoleArt} from "@/components/Art";
import type {RoleSetupItem} from "@/lib/types";
export default function RoleRoster({items,revealed=false}:{items:RoleSetupItem[];revealed?:boolean}){
  return <div className="role-strip" aria-label="本局角色">
    {items.map(item=><span key={item.role}><RoleArt role={item.role}/>{item.label}<b>×{item.count}</b></span>)}
    {revealed&&<strong>管理员观战</strong>}
  </div>
}

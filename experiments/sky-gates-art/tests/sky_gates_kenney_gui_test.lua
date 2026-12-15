vmath={vector3=function(...) return {...} end,vector4=function(...) return {...} end}
gui={play_flipbook=function(n,id) n.flipbook=id end}
for _,id in ipairs({"texture","position","size","enabled"}) do
    gui["set_"..id]=function(n,data) n[id]=data end
end
local Sky=require("main.sky_gates_kenney_gui")
local nodes={}
local function rect(x,y,w,h,_,color)
    local n={position={x,y},size={w,h},color=color}
    nodes[#nodes+1]=n
    return n
end
local board={l=36,b=58,r=924,t=430}
local v=Sky.new(rect,board,4)
local atlas=assert(io.open("art/sky_gates_kenney.atlas")):read("*a")
for _, n in ipairs(nodes) do
    if n.flipbook then
        assert(atlas:find("/art/"..n.flipbook..".png",1,true))
        assert(io.open("art/"..n.flipbook..".png")):close()
    end
end
local count=#nodes
local function bounds(n)
    local p,s=n.position,n.size
    return p[1]-s[1]*.5,p[2]-s[2]*.5,p[1]+s[1]*.5,p[2]+s[2]*.5
end
for i=0,400 do
    local x=980-i*3
    local gate={l=x,r=x+84,b=64+i%239,t=174+i%239}
    Sky.update(v,{gates={gate},time=i/60,plane={x=163,y=239,w=64,h=50}})
    for _, column in ipairs({v.gates[1].lower,v.gates[1].upper}) do
        for _,n in pairs(column) do
            if n.enabled then
                local l,b,r,t=bounds(n)
                assert(l>=board.l-1e-8 and r<=board.r+1e-8 and t<=board.t and b>=board.b)
                assert(t<=gate.b or b>=gate.t,"paint outside collision volume")
            end
        end
    end
    assert(gate.l==x and #nodes==count and v.plane.enabled and not v.rival.enabled)
end
Sky.update(v,{gates={{l=60,r=140,b=10,t=60},{l=116,r=195,b=429,t=470}}})
assert(not v.gates[1].lower.body.enabled and v.gates[1].upper.edge.enabled)
assert(not v.gates[2].upper.body.enabled and v.gates[2].lower.edge.enabled)
Sky.update(v,{gates={}})
assert(not v.gates[1].upper.body.enabled and not v.plane.enabled)
print("Sky Gates art: atlas, 401 clipped gate states, fixed node pool and hidden absent aircraft OK")
if arg[1]=="--preview" then
    local function label(x,y,t,k,c)
        local n=rect(x,y,0,0,nil,c)
        n.text,n.k=t,k
    end
    local C=vmath.vector4
    local white=C(.95,.97,.94,1)
    local gold=C(1,.84,.49,1)
    local muted=C(.66,.79,.80,1)
    Sky.update(v,{gates={{l=343,r=427,b=165,t=306},{l=607,r=691,b=218,t=349},{l=871,r=955,b=127,t=256}},
        time=1.5,plane={x=183,y=240,w=64,h=50},rival={x=123,y=208,w=54,h=42}})
    rect(480,430,888,2,nil,C(.38,.57,.60,1))
    rect(480,58,888,2,nil,C(.38,.57,.60,1))
    label(97,509,"ARCADE",.47,gold)
    label(195,472,"SKY GATES",1.33,white)
    label(678,492,"PORTES",.38,muted)
    label(678,469,"08",.96,white)
    label(796,492,"RIVAL",.38,muted)
    label(796,469,"07",.96,white)
    label(480,29,"ESPACE  /  IMPULSION",.52,muted)
    local f=assert(io.open("scene.tsv","w"))
    for _,n in ipairs(nodes) do
        if n.enabled~=false then
            local c=n.color or {1,1,1,1}
            f:write(table.concat({n.position[1],n.position[2],n.size[1],n.size[2],c[1],c[2],c[3],c[4],
                n.flipbook or "-",n.k or 0,n.text or "-"},"\t"),"\n")
        end
    end
    f:close()
end

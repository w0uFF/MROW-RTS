-- Presentation only. All positions, bounds and scores come from the game.
local M = {}
local V, C = vmath.vector3, vmath.vector4
local W = C(1,1,1,1)
local function image(rect, x, y, w, h, name, tint)
    local n = rect(x,y,w,h,nil,tint or W)
    gui.set_texture(n,"sky_gates_kenney")
    gui.play_flipbook(n,name)
    return n
end
local function box(rect, color)
    return rect(0,0,1,1,nil,color)
end
local function place(n, left, bottom, right, top)
    local visible = left < right and bottom < top
    gui.set_enabled(n,visible)
    if visible then
        gui.set_position(n,V((left+right)*.5,(bottom+top)*.5,0))
        gui.set_size(n,V(right-left,top-bottom,0))
    end
end
local function column(rect)
    return {
        body = box(rect,C(.16,.23,.27,1)),
        center = box(rect,C(.25,.36,.41,1)),
        seam = box(rect,C(.40,.51,.53,1)),
        shadow = box(rect,C(.10,.16,.19,1)),
        foot = image(rect,0,0,1,1,"sky_cap"),
        marker_a = box(rect,C(.24,.23,.17,1)),
        marker_b = box(rect,C(.24,.23,.17,1)),
        edge = box(rect,C(1,.82,.39,1)),
    }
end
local function paint_column(n,l,b,r,t,lip,at_top)
    local cap = math.min(13,math.max(0,t-b))
    place(n.body,l,b,r,t)
    place(n.center,l+(r-l)*.18,b,r-(r-l)*.20,t)
    local width = math.max(0,r-l)
    place(n.seam,l+width*.18,b,l+width*.21,t)
    place(n.shadow,l+width*.77,b,l+width*.82,t)
    local b0,t0 = at_top and t-cap or b, at_top and t or b+cap
    place(n.foot,l,b0,r,t0)
    local band = math.min(7,cap)
    local cap_y = (b0+t0)*.5
    local stamp = lip and width>22 and band>3
    if stamp then
        place(n.marker_a,l+width*.18,cap_y-band*.5,l+width*.25,cap_y+band*.5)
        place(n.marker_b,l+width*.75,cap_y-band*.5,l+width*.82,cap_y+band*.5)
    else
        place(n.marker_a,0,0,0,0)
        place(n.marker_b,0,0,0,0)
    end
    local line = math.min(2,cap)
    if not lip then line = 0 end
    local edge = at_top and t or b
    place(n.edge,l,at_top and edge-line or edge,r,at_top and edge or edge+line)
end
function M.new(rect, board, max_gates)
    assert(board.l<board.r and board.b<board.t,"invalid board")
    assert(max_gates>=1 and max_gates%1==0,"invalid gate pool")
    local l,b,r,t=board.l,board.b,board.r,board.t
    local w,h=r-l,t-b
    local cx=(l+r)*.5
    local v={board={l=l,b=b,r=r,t=t},gates={}}
    for i=0,23 do
        local k=i/23
        rect(cx,b+h*(i+.5)/24,w,h/24+.25,nil,C(.55-k*.29,.78-k*.29,.79-k*.22,1))
    end
    image(rect,cx,b+h*.68,w*.95,h*.33,"sky_clouds",C(.78,.93,.96,.43))
    image(rect,cx,b+h*.25,w,h*.50,"sky_mountains",C(.54,.77,.84,.72))
    image(rect,cx,b+h*.14,w,h*.28,"sky_hills",C(.34,.61,.66,.85))
    for i=1,max_gates do
        v.gates[i]={lower=column(rect),upper=column(rect)}
    end
    v.rival=image(rect,0,0,1,1,"sky_rival",C(.86,.95,1,.62))
    v.plane=image(rect,0,0,1,1,"sky_plane1")
    return v
end
local function aircraft(n,p,B)
    if not p or p.w<=0 or p.h<=0 or p.x-p.w*.5<B.l or
        p.x+p.w*.5>B.r or p.y-p.h*.5<B.b or p.y+p.h*.5>B.t then
        gui.set_enabled(n,false)
        return
    end
    place(n,p.x-p.w*.5,p.y-p.h*.5,p.x+p.w*.5,p.y+p.h*.5)
end
function M.update(v, s)
    local B=v.board
    assert(#s.gates<=#v.gates,"increase Sky Gates render pool")
    for i,g in ipairs(v.gates) do
        local p=s.gates[i]
        if p then
            local l,r=math.max(p.l,B.l),math.min(p.r,B.r)
            local gap_b=math.max(B.b,math.min(B.t,p.b))
            local gap_t=math.max(B.b,math.min(B.t,p.t))
            paint_column(g.lower,l,B.b,r,gap_b,p.b>=B.b and p.b<=B.t,true)
            paint_column(g.upper,l,gap_t,r,B.t,p.t>=B.b and p.t<=B.t,false)
        else
            paint_column(g.lower,0,0,0,0,false,true)
            paint_column(g.upper,0,0,0,0,false,false)
        end
    end
    aircraft(v.rival,s.rival,B)
    aircraft(v.plane,s.plane,B)
    local frame=1+math.floor(math.max(0,s.time or 0)*13)%3
    if frame~=v.frame then
        gui.play_flipbook(v.plane,"sky_plane"..frame)
        v.frame=frame
    end
end
return M

local P=require("main.arcade_golf")
local S=require("main.pocket_putt_scenery")
for _,b in ipairs(S.margin(P)) do
    assert(b.x+b.w/2<P.left or b.x-b.w/2>P.right)
end
local seen={}
for _,id in ipairs({"garden","dunes","water"}) do
    local theme=S.theme(id)
    assert(not seen[theme.flag]);seen[theme.flag]=true
    for _,key in ipairs({"flag","badge","foliage"}) do
        local f=assert(io.open("art/golf_"..theme[key]..".png","rb"))
        assert(f:read(8)=="\137PNG\r\n\26\n");f:close()
    end
end
for _,edge in ipairs(S.bridge_edges({x=438,y=296,w=64,h=61})) do
    assert(edge.x-edge.w/2==438 and edge.x+edge.w/2==502)
    assert(edge.y-edge.h/2>=296 and edge.y+edge.h/2<=357)
end
print("Pocket Putt scenery: unique flags and landmarks, rail trim within physical bridge footprint, props outside playfield.")

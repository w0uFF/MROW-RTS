-- Presentation only: course geometry and input remain in their own modules.
local M={}
local themes={
    garden={flag="flag_ruby",badge="landmark_keep",foliage="verge_tree",stone="brick",
        base={.15,.23,.17,1}, trim={.78,.60,.36,1}},
    dunes={flag="flag_navy",badge="landmark_mill",foliage="verge_rocks",stone="brick",
        base={.40,.26,.17,1}, trim={.88,.66,.40,1}},
    water={flag="flag_jade",badge="landmark_arch",foliage="verge_reeds",stone="ruin",
        base={.17,.26,.30,1}, trim={.66,.79,.78,1}},
}
function M.theme(course_id)
    return assert(themes[course_id],"Unknown Pocket Putt theme")
end
function M.margin(bounds)
    return {
        {x=bounds.left-44,y=325,w=48,h=55},
        {x=bounds.right+43,y=189,w=49,h=58},
    }
end
function M.flag_bounds(course)
    -- Base of the pole indicates the cup. Keep the artwork off the center.
    return course.cup_x+5,course.cup_y+21,23,42
end
function M.bridge_edges(bridge)
    -- A thin edge only, on the two sides parallel to the travel direction.
    return {
        {x=bridge.x+bridge.w/2,y=bridge.y+2,w=bridge.w,h=4},
        {x=bridge.x+bridge.w/2,y=bridge.y+bridge.h-2,w=bridge.w,h=4},
    }
end
return M

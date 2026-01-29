import { world, system } from "@minecraft/server";

world.sendMessage("CampingTweaks: script loaded");

system.runInterval(() => {
     world.sendMessage("CampingTweaks: running");
}, 200);

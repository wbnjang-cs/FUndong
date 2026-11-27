import { BicepCurl } from "./exercises/BicepCurl";

export const config = {
    Global: {
     model: "full",
     confidenceHigh: 0.8,
     confidenceMid: 0.4,
     inputType: { model: { type: "select", options: ["lite", "full", "heavy"], restartNeeded: true } },
    }
    ,"Bicep Curl" : {
        repUpper: 55
        ,repLower:110
        ,warnUpper: 30
        ,warnLower: 165
        ,warnDesync: 30
        ,warnCoolDown: 1000
        ,}
    ,"Single Arm Curl" : {
        repUpper: 55
        ,repLower:110
        ,warnUpper: 30
        ,warnLower: 165
        ,warnCoolDown: 1000},
      "Squat" : {
        squatAngle : 75,
        riseAngle : 130,
        startAngle : 110
      }
      ,"Seated Reverse Fly" : {
          repUpper: 160,
          repLower: 100,
          elbowBend: 140,
          desync: 30
      }
};

export const defaultConfig = structuredClone(config);

function loadSettings() {
  const raw = localStorage.getItem("settings");
  if (!raw) return;

  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return;
  }

  for (const section of Object.keys(config)) {
    for (const key of Object.keys(config[section])) {
      if (key === "inputType") continue;
      const value = saved?.[section]?.[key];
      if (typeof value === typeof config[section][key]) {
        config[section][key] = value;
      }
    }
  }
}

loadSettings();
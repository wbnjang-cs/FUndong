// workout/exercises/index.js

import { BicepCurl } from "./BicepCurl";
import { SingleArmCurl } from "./SingleCurl";
import { Squat } from "./Squat";

export const exercises = {
  "Bicep Curl": BicepCurl,
  "Single Arm Curl": SingleArmCurl,
  "Squat" : Squat
};

import { LM } from "../constants";

export const globalPreviewExercise = {
  anglesNeeded: {
    elbowR: [LM.rightShoulder, LM.rightElbow, LM.rightWrist],
    elbowL: [LM.leftShoulder, LM.leftElbow, LM.leftWrist],
    kneeR: [LM.rightHip, LM.rightKnee, LM.rightAnkle],
    kneeL: [LM.leftHip, LM.leftKnee, LM.leftAnkle],
  },
  warnings: {},
  handleAngles: () => () => {},
};
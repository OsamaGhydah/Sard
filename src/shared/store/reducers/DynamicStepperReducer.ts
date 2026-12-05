import { createSlice } from '@reduxjs/toolkit';
import { REMOVE_STEPES, SET_CURRENT_STEP, SET_FORM_CONTROLS_STEP, SET_REF_COMPONENT_ID, SET_STEPE_RES, SET_STEPES } from '@/shared/store/actions/DynamicStepperActions';

interface Step {
  key: string;
  title: string;
  hideButtons: boolean;
  refComponentId?: string | number;
  formControls?: string | number;
  load?: string | number;
}

export type StepperScopedState = {
  Steps: Record<string, Step>;
  arrayOfSteps: Step[];
  initialSteps: Record<string, Step>;
  currentStep: Step;
  refComponentId: string | number;
  submitStepRes: any;
};

export type DynamicStepperStateType = {
  [stepperKey: string]: StepperScopedState;
};

const initialState: DynamicStepperStateType = {};

export const DynamicStepperReducer = createSlice({
  name: 'DynamicStepper',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(SET_STEPES, (state, action: any) => {
      const { stepperKey, steps } = action.payload;
      const initialMap = steps.reduce((acc: any, step: Step) => {
        acc[step.key] = step;
        return acc;
      }, {});

      state[stepperKey] = {
        Steps: initialMap,
        initialSteps: initialMap,
        currentStep: steps[0],
        arrayOfSteps: steps,
        refComponentId: 0,
        submitStepRes: null,
      };
    });

    builder.addCase(SET_CURRENT_STEP, (state, action: any) => {
      const { stepperKey, currentStep } = action.payload;
      const currentStepper = state[stepperKey];
      const Step = state[stepperKey].Steps[currentStep.key];
      if (currentStepper) {
        state[stepperKey] = {
          ...currentStepper,
          currentStep: Step,
        };
      }
    });

    // builder.addCase(SET_REF_COMPONENT_ID, (state, action: any) => {
    //   const { stepperKey, refComponentId } = action.payload;

    //   const currentStepper = state[stepperKey];
    //   if (currentStepper) {
    //     state[stepperKey] = {
    //       ...currentStepper,
    //       refComponentId,
    //     };
    //   }
    // });

    builder.addCase(SET_REF_COMPONENT_ID, (state, action: any) => {
      const { stepperKey, refComponentId, StepId } = action.payload;

      const currentStepper = state[stepperKey];
      if (currentStepper) {
        currentStepper.refComponentId = refComponentId;
        if (StepId && currentStepper.Steps[StepId]) {
          currentStepper.Steps[StepId] = {
            ...currentStepper.Steps[StepId],
            refComponentId,
          };
        }
        if (StepId && currentStepper.currentStep.key === StepId) {
          currentStepper.currentStep = {
            ...currentStepper.currentStep,
            refComponentId,
          };
        }
      }
    });

    builder.addCase(SET_FORM_CONTROLS_STEP, (state, action: any) => {
      const { formControls, stepId, stepperKey } = action.payload;
      const currentStepper = state[stepperKey];
      if (currentStepper && currentStepper.Steps[stepId]) {
        currentStepper.Steps[stepId] = {
          ...currentStepper.Steps[stepId],
          formControls,
        };

        if (currentStepper.currentStep.key === stepId) {
          currentStepper.currentStep = {
            ...currentStepper.currentStep,
            formControls,
          };
        }
      }
    });

    builder.addCase(SET_STEPE_RES, (state, action: any) => {
      const { stepperKey, stepRes } = action.payload;

      const currentStepper = state[stepperKey];
      currentStepper.submitStepRes = stepRes;
    });

    builder.addCase(REMOVE_STEPES, (state, action: any) => {
      const { stepperKey } = action.payload;
      delete state[stepperKey];
    });
  },
}).reducer;

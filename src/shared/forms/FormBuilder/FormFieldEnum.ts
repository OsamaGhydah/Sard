// src/components/FormBuilder/formFieldHelpers.ts

export enum ControlType {
  text = 1,
  select = 2,
  date = 3,
  checkBox = 7,
  phoneNumber = 18,
  radio = 8,
  label = 11,
  texAtrea = 9,
  button = 14,
  linkButton = 15,
  DataTable = 12,
  FileUpload = 6,

  Download = 13,
  Slider = 16,
  HijriCalendar = 17,

  Row = 4,
  FieldSet = 5,
  TextBoxEditor = 10,
  ImportUploader = 19,
  EditableDataTable = 20,
  Suggest = 21,
}

export enum ActionTypes {
  Show = 1,

  Hide = 2,

  ConvertToRequired = 3,

  Enable = 4,

  Disable = 5,

  PerformAction = 6,

  ShowCalculation = 7,

  TerminateProcess = 8,

  ConvertToOptional = 9,

  ChangeValue = 10,

  ShowMessage = 11,

  IgnoreCurrentIntegration = 12,

  ExecuteIntegration = 13,

  Stop = 14,

  FormatDate = 15,

  DiscardElement = 16,

  SendBV = 17,

  Redirect = 18,

  ShowCustomMessage = 19,

  ChangeListValue = 20,
}

export enum Operator {
  And = 1,
  Or = 2,
  AndWithBrackets = 4,
  Brackets = 5,
}

export enum Validator {
  LessThan = 1,

  GreaterThan = 2,

  LessOrEqual = 3,

  GreaterOrEqual = 4,

  Equal = 5,

  NotEqual = 6,

  Like = 7,

  StartsWith = 8,

  EndsWith = 9,

  Between = 10,

  Exisit = 11,

  NotExisit = 12,

  CompareWithSystemDate = 13,
  
  NotEmpty = 14,
}

export enum SourceType {
  static = 3,
  api = 4,
}

export enum visibilityType {
  web = 2,
  mobile = 3,
  booth = 1,
}

export enum labelType {
  string = 1,
  text = 2,
  image = 3,
}

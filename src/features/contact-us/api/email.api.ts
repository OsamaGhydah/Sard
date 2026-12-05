import { FeedbackFormValues } from '@/features/contact-us/components/Feedback/Feedback.types';
import { ENotificationType, ESendVia } from '@/shared/constants/SendNotificationEnums';
import { SMSProvider } from '@/shared/config/env';
import HttpClient from '@/shared/api/http';
const controllerPath = 'Notification';


export const feedbackSubmit = (
  values: FeedbackFormValues,
  customerEmails: string[],
  templateId: string,
) => {
  const httpClient = new HttpClient();

  const payload = {
    MessageTitle: 'Customer Feedback',
    MessageBody: '',
    NotificationType: ENotificationType.Email,
    SendVia: ESendVia.Email,
    SendValue: customerEmails,
    SMSProvider: SMSProvider,
    Severity: 1,
    EmailTemplateId: templateId,
    EmailOptions: {
      TemplateId: templateId,
      isHtml: true,
      attachment: null,
      Params: [
        { Param: '[name]', Value: values.name },
        {
          Param: '[email]',
          Value: values.email,
        },
        {
          Param: '[number]',
          Value: values.mobile,
        },
        {
          Param: '[isuseful]',
          Value: values.rate,
        },
        {
          Param: '[satisfied]',
          Value: values.satisfied,
        },
        {
          Param: '[suggestions]',
          Value: values.suggestion,
        },
      ],
    },
  };

  return httpClient.Post(controllerPath + `/Send`, payload);
};

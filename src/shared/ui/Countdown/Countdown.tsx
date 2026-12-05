import React, { useEffect, useState } from 'react';
import { FunctionType } from '@/shared/types/common';
import CustomText from '@/shared/ui/CustomText/CustomText';
import { CultureId, arCultureId } from '@/shared/config/env';
import { Colors } from '@/shared/theme/colors';

type Props = {
  initialValueinSeconds: number;
  onFinish?: FunctionType;
  textStyle: any;
};
function Countdown(props: Props) {
  const [time, setTime] = useState(props.initialValueinSeconds);
  const timerRef = React.useRef(time);
  useEffect(() => {
    const timerId = setInterval(() => {
      timerRef.current -= 1;
      if (timerRef.current < 0) {
        clearInterval(timerId);
        {
          props.onFinish && props.onFinish();
        }
      } else {
        setTime(timerRef.current);
      }
    }, 1000);
    return () => {
      clearInterval(timerId);
    };
  }, []);

  return (
    <>
      {CultureId != arCultureId ? (
        <CustomText style={[{ color: Colors.black, ...props.textStyle }]}>
          {Math.floor((time - Math.floor(time / 3600)) / 60) < 10 ? '0' : ''}
          {Math.floor((time - Math.floor(time / 3600)) / 60)} :
          {time - Math.floor(time / 60) * 60 < 10 ? '0' : ''}
          {time - Math.floor(time / 60) * 60}
        </CustomText>
      ) : (
        <CustomText
          style={[
            {
              color: Colors.black,
              direction: 'rtl',
              textAlign: 'right',
              ...props.textStyle,
            },
          ]}
        >
          {Math.floor((time - Math.floor(time / 3600)) / 60) < 10 ? '0' : ''}
          {Math.floor((time - Math.floor(time / 3600)) / 60)}:
          {time - Math.floor(time / 60) * 60 < 10 ? '0' : ''}
          {time - Math.floor(time / 60) * 60}{' '}
        </CustomText>
      )}
    </>
  );
}
export default Countdown;

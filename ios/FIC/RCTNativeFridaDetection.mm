#import "RCTNativeFridaDetection.h"

#import <ReactCommon/RCTTurboModule.h>
#import <arpa/inet.h>
#import <fcntl.h>
#import <mach-o/dyld.h>
#import <sys/socket.h>
#import <sys/sysctl.h>
#import <sys/types.h>
#import <unistd.h>

@implementation RCTNativeFridaDetection

+ (NSString *)moduleName
{
  return @"NativeFridaDetection";
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeFridaDetectionSpecJSI>(params);
}

- (void)isDetected:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED, 0), ^{
    @try {
      NSMutableArray<NSString *> *details = [NSMutableArray array];
      BOOL fridaDetected = NO;

      NSString *dyldHit = [RCTNativeFridaDetection checkLoadedDylibs];
      if (dyldHit != nil) {
        fridaDetected = YES;
        [details addObject:dyldHit];
      }

      for (NSString *envHit in [RCTNativeFridaDetection checkSuspiciousEnvironment]) {
        fridaDetected = YES;
        [details addObject:envHit];
      }

      for (NSString *portHit in [RCTNativeFridaDetection checkFridaPorts]) {
        fridaDetected = YES;
        [details addObject:portHit];
      }

      if ([RCTNativeFridaDetection isDebuggerAttached]) {
        [details addObject:@"Debugger attached (sysctl P_TRACED)"];
      }

      resolve(@{
        @"detected" : @(fridaDetected),
        @"platform" : @"ios",
        @"details" : details,
      });
    } @catch (NSException *exception) {
      reject(@"FRIDA_DETECTION_ERROR", exception.reason, nil);
    }
  });
}

#pragma mark - Detection helpers

+ (nullable NSString *)checkLoadedDylibs
{
  NSArray<NSString *> *markers = @[
    @"frida", @"fridagadget", @"gadget", @"cycript", @"substrate", @"substitute",
    @"libhooker"
  ];

  uint32_t count = _dyld_image_count();
  for (uint32_t i = 0; i < count; i++) {
    const char *cName = _dyld_get_image_name(i);
    if (cName == NULL) {
      continue;
    }
    NSString *imageName = [[NSString stringWithUTF8String:cName] lowercaseString];
    for (NSString *marker in markers) {
      if ([imageName containsString:marker]) {
        return [NSString
            stringWithFormat:@"Loaded image match: \"%@\" in %@", marker, imageName];
      }
    }
  }
  return nil;
}

+ (NSArray<NSString *> *)checkSuspiciousEnvironment
{
  NSMutableArray<NSString *> *hits = [NSMutableArray array];
  NSArray<NSArray<NSString *> *> *envVars = @[
    @[ @"DYLD_INSERT_LIBRARIES", @"DYLD_INSERT_LIBRARIES" ],
    @[ @"FRIDA_VERSION", @"FRIDA_VERSION" ],
  ];

  for (NSArray<NSString *> *pair in envVars) {
    const char *raw = getenv(pair[0].UTF8String);
    if (raw == NULL) {
      continue;
    }
    NSString *value =
        [[NSString stringWithUTF8String:raw] stringByTrimmingCharactersInSet:
                                            [NSCharacterSet whitespaceAndNewlineCharacterSet]];
    if (value.length > 0) {
      [hits addObject:[NSString stringWithFormat:@"Environment variable set: %@", pair[1]]];
    }
  }
  return hits;
}

+ (NSArray<NSString *> *)checkFridaPorts
{
  NSMutableArray<NSString *> *hits = [NSMutableArray array];
  NSArray<NSNumber *> *ports = @[ @27042, @27043 ];

  for (NSNumber *portNumber in ports) {
    if ([self isLocalPortOpen:portNumber.unsignedShortValue timeout:0.15]) {
      [hits addObject:[NSString stringWithFormat:@"Frida port open: 127.0.0.1:%@",
                                                 portNumber]];
    }
  }
  return hits;
}

+ (BOOL)isLocalPortOpen:(uint16_t)port timeout:(NSTimeInterval)timeout
{
  int sock = socket(AF_INET, SOCK_STREAM, 0);
  if (sock < 0) {
    return NO;
  }

  int flags = fcntl(sock, F_GETFL, 0);
  if (flags >= 0) {
    fcntl(sock, F_SETFL, flags | O_NONBLOCK);
  }

  struct sockaddr_in addr;
  memset(&addr, 0, sizeof(addr));
  addr.sin_len = sizeof(addr);
  addr.sin_family = AF_INET;
  addr.sin_port = htons(port);
  addr.sin_addr.s_addr = inet_addr("127.0.0.1");

  int connectResult = connect(sock, (struct sockaddr *)&addr, sizeof(addr));
  if (connectResult == 0) {
    close(sock);
    return YES;
  }

  int connectErrno = errno;
  if (connectErrno != EINPROGRESS && connectErrno != EALREADY && connectErrno != EWOULDBLOCK) {
    close(sock);
    return NO;
  }

  fd_set writeSet;
  FD_ZERO(&writeSet);
  FD_SET(sock, &writeSet);

  struct timeval tv;
  tv.tv_sec = (time_t)timeout;
  tv.tv_usec = (suseconds_t)((timeout - (NSTimeInterval)tv.tv_sec) * 1000000.0);

  int selectResult = select(sock + 1, NULL, &writeSet, NULL, &tv);
  if (selectResult <= 0) {
    close(sock);
    return NO;
  }

  int soError = 0;
  socklen_t len = sizeof(soError);
  getsockopt(sock, SOL_SOCKET, SO_ERROR, &soError, &len);
  close(sock);
  return soError == 0;
}

+ (BOOL)isDebuggerAttached
{
  struct kinfo_proc info;
  size_t size = sizeof(info);
  int mib[4] = {CTL_KERN, KERN_PROC, KERN_PROC_PID, getpid()};
  memset(&info, 0, sizeof(info));

  if (sysctl(mib, 4, &info, &size, NULL, 0) != 0) {
    return NO;
  }
  return (info.kp_proc.p_flag & P_TRACED) != 0;
}

@end

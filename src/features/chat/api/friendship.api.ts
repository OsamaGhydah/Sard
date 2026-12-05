import HttpClient from '@/shared/api/http';

// TEST ONLY .
// export const getAllUsers = () => {
//   return axios.post(
//     'https://healingweb.eskademo.com/api/UserFriendsship/GetAllUsers',
//     {
//       pagination: {
//         start: 0,
//         number: 1e4,
//       },
//       search: {
//         roleIds: [1, 6, 9],
//         userName: '',
//         fullName: '',
//         email: '',
//       },
//     },
//     {
//       headers: {
//         siteid: 2,
//         source: 2,
//         authorization: `Bearer ${CHAT_TEST_TOKEN}`,
//         cultureid: 2,
//         pointerid: '04b625881e624ca6a9829281791006e1',
//         signature:
//           '075c4170e1e3311badb613e6a8655f3df0b4fcd0faad24abfae967afef5e86c9',
//         'dcms-apikey': 'B8524FE6151c40B38E69F5Ac476646EC',
//         oldcontenttype: 'JSON',
//       },
//     },
//   );
// };
//
export const GetAllFriends = () => {
  let client: HttpClient = new HttpClient();
  return client.Post('UserFriendsship/GetAllFriends', {
    pagination: {
      start: 0,
      number: 1e4,
    },
    search: {
      roleIds: null,
      userName: null,
      fullName: null,
      email: null,
    },
  });
};

export const requestAndConfirmFriendship = (userId: any) => {
  let client: HttpClient = new HttpClient();
  return client.Post(`UserFriendsship/RequestAndConfirmFriendship`, {
    userId: userId,
  });
};

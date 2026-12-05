import {Colors} from '@/shared/theme/colors';
import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  // Chat Item
  chatItem: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 3},
    shadowRadius: 4,
    elevation: 2,
  },
  // chatItemContent: {
  //   // flexDirection: 'row',
  //   alignItems: 'center',
  //   paddingVertical: 10,
  //   paddingHorizontal: 12,
  // },
  chatItemContent: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  avatarContainer: {
    position: 'relative',
    // marginRight: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  avatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.lightTernary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00C851',
    borderWidth: 2,
    borderColor: '#fff',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  nameRow: {
    // flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start', // <-- add this

    marginBottom: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    maxWidth: '70%',
    // textAlign: 'auto',
  },
  time: {
    fontSize: 12,
    color: '#999',
    // marginLeft: 8,
  },
  messageRow: {
    // flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  message: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    // marginRight: 8,
  },
  unreadBadge: {
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
  },
  unreadText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
});

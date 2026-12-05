import {outsideMargin, textSize} from '@/shared/theme/globalStyles';
import {Colors} from '@/shared/theme/colors';
import {StyleSheet} from 'react-native';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';

const HEADER_HEIGHT = 140;
export const styles = StyleSheet.create({
  container: {},
  gradientHeader: {
    width: '100%',
    height: HEADER_HEIGHT,
    paddingHorizontal: 16,
    paddingTop: 25,
    paddingBottom: 12,
    justifyContent: 'flex-start',
    backgroundColor: 'red',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandIcon: {
    width: 40,
    height: 40,
    marginRight: 8,
    resizeMode: 'contain',
  },
  searchBarContainer: {
    zIndex: 1,
    marginVertical: outsideMargin,
  },
  searchSectionStyle: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    height: heightPercentage(6),
    borderWidth: widthPercentage(0.4),
    borderColor: Colors.primary,
    width: '95%',
  },
  iconContainerStyle: {
    paddingLeft: 10,
  },
  searchInputTextStyle: {
    color: '#333',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
  },
  emptyStateContainer: {
    marginTop: 50,
    alignItems: 'center',
    minHeight: heightPercentage(65),
  },
  emptyStateText: {
    fontSize: textSize * 1.2,
    fontWeight: 'bold',
  },

  // Floating Action Button
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3369E7',
    justifyContent: 'center',
    alignItems: 'center',

    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    // Elevation for Android
    elevation: 5,
  },
  fabIcon: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

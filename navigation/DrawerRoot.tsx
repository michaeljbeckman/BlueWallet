import { createDrawerNavigator, DrawerContentComponentProps, DrawerScreenProps, getDrawerStatusFromState } from '@react-navigation/drawer';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useWindowDimensions } from 'react-native';
import { WIDE_LAYOUT_MIN_LENGTH } from '../blue_modules/layout';
import DrawerList from '../screen/wallets/DrawerList';
import DetailViewStackScreensStack from './DetailViewScreensStack';
import { DrawerParamList } from './DrawerParamList';
import useCompanionListeners from '../hooks/useCompanionListeners';

const Drawer = createDrawerNavigator<DrawerParamList>();
type DrawerNavigation = DrawerScreenProps<DrawerParamList, 'DetailViewStackScreensStack'>['navigation'];
const DrawerNavigationContext = createContext<{
  registerNavigation: (navigation: DrawerNavigation | null) => void;
  closeDrawer: () => void;
}>({ registerNavigation: () => {}, closeDrawer: () => {} });
const DrawerContent = (props: DrawerContentComponentProps) =>
  getDrawerStatusFromState(props.state) === 'open' ? <DrawerList {...props} /> : null;

const DrawerScreen = ({ navigation }: DrawerScreenProps<DrawerParamList, 'DetailViewStackScreensStack'>) => {
  const { registerNavigation, closeDrawer } = useContext(DrawerNavigationContext);

  useEffect(() => {
    registerNavigation(navigation);
    return () => registerNavigation(null);
  }, [navigation, registerNavigation]);

  return <DetailViewStackScreensStack onCloseDrawer={closeDrawer} />;
};

const DrawerRoot = () => {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_LAYOUT_MIN_LENGTH;
  const defaultStatus = useRef<'open' | 'closed'>(isWide ? 'open' : 'closed').current;
  const drawerNavigation = useRef<DrawerNavigation | null>(null);
  const unsubscribeState = useRef<(() => void) | undefined>(undefined);
  const manuallyClosed = useRef(false);
  const isWideRef = useRef(isWide);
  isWideRef.current = isWide;
  const syncDrawer = useCallback(() => {
    const navigation = drawerNavigation.current;
    if (!navigation) return;
    const isOpen = getDrawerStatusFromState(navigation.getState()) === 'open';
    if (isWideRef.current && !manuallyClosed.current && !isOpen) navigation.openDrawer();
    else if (!isWideRef.current && isOpen) navigation.closeDrawer();
  }, []);
  const registerNavigation = useCallback(
    (navigation: DrawerNavigation | null) => {
      unsubscribeState.current?.();
      unsubscribeState.current = undefined;
      drawerNavigation.current = navigation;
      if (navigation) {
        unsubscribeState.current = navigation.addListener('state', syncDrawer);
        syncDrawer();
      }
    },
    [syncDrawer],
  );
  const closeDrawer = useCallback(() => {
    manuallyClosed.current = true;
    drawerNavigation.current?.closeDrawer();
  }, []);
  const drawerContext = useMemo(() => ({ registerNavigation, closeDrawer }), [registerNavigation, closeDrawer]);

  useEffect(() => {
    manuallyClosed.current = false;
    syncDrawer();
  }, [isWide, syncDrawer]);
  useCompanionListeners();

  return (
    <DrawerNavigationContext.Provider value={drawerContext}>
      <Drawer.Navigator
        screenOptions={({ navigation }) => ({
          drawerStyle: { width: getDrawerStatusFromState(navigation.getState()) === 'open' ? Math.min(320, width) : 0, height: '100%' },
          drawerType: 'permanent',
          overlayStyle: { backgroundColor: 'rgba(0, 0, 0, 0.4)' },
          swipeEnabled: false,
          headerShown: false,
        })}
        drawerContent={DrawerContent}
        initialRouteName="DetailViewStackScreensStack"
        defaultStatus={defaultStatus}
      >
        <Drawer.Screen name="DetailViewStackScreensStack" component={DrawerScreen} />
      </Drawer.Navigator>
    </DrawerNavigationContext.Provider>
  );
};

export default DrawerRoot;

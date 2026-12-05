export const handleScroll = (event: any,onScrollUp:any,onScrollDown:any,showHeaderOnScroll?: boolean) => {
    if (!showHeaderOnScroll) {
        return;
    }
    const currentScrollY = event.nativeEvent.contentOffset.y;
    if (currentScrollY > 100 ) {
        onScrollDown()
    } else {
        onScrollUp()
    }

}
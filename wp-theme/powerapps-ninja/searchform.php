<?php
/**
 * Search form.
 *
 * @package powerapps-ninja
 */
$pn_sid = wp_unique_id( 'search-' );
?>
<form role="search" method="get" class="search-form" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label class="screen-reader-text" for="<?php echo esc_attr( $pn_sid ); ?>"><?php esc_html_e( 'Search guides', 'powerapps-ninja' ); ?></label>
	<input type="search" id="<?php echo esc_attr( $pn_sid ); ?>" name="s" value="<?php echo esc_attr( get_search_query() ); ?>" placeholder="<?php esc_attr_e( 'Search guides, e.g. Power Pages, Patch, Dataverse…', 'powerapps-ninja' ); ?>">
	<button type="submit"><?php esc_html_e( 'Search', 'powerapps-ninja' ); ?></button>
</form>

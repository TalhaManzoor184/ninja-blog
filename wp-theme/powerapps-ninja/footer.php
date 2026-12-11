<?php
/**
 * Footer: same columns as the tools site, plus contact details.
 *
 * @package powerapps-ninja
 */
$pn_address = pn_opt( 'pn_address' );
$pn_phone   = pn_opt( 'pn_phone' );
$pn_email   = pn_opt( 'pn_email' );
?>
<footer class="site-footer">
	<div class="wrap footer-grid">
		<div>
			<p class="title"><a class="brand" href="<?php echo esc_url( pn_tool_url() ); ?>"><?php echo pn_logo_svg(); // phpcs:ignore ?> <span>PowerApps Ninja</span></a></p>
			<p><?php echo esc_html( pn_opt( 'pn_footer_about' ) ); ?></p>
			<ul class="contact-list">
				<?php if ( $pn_address ) : ?><li><span aria-hidden="true">📍</span><span><?php echo nl2br( esc_html( $pn_address ) ); ?></span></li><?php endif; ?>
				<?php if ( $pn_phone ) : ?><li><span aria-hidden="true">☎</span><a href="tel:<?php echo esc_attr( preg_replace( '/[^0-9+]/', '', $pn_phone ) ); ?>"><?php echo esc_html( $pn_phone ); ?></a></li><?php endif; ?>
				<?php if ( $pn_email ) : ?><li><span aria-hidden="true">✉</span><a href="mailto:<?php echo esc_attr( antispambot( $pn_email ) ); ?>"><?php echo esc_html( antispambot( $pn_email ) ); ?></a></li><?php endif; ?>
			</ul>
		</div>
		<nav aria-label="<?php esc_attr_e( 'Tool categories', 'powerapps-ninja' ); ?>">
			<p class="title"><?php esc_html_e( 'Categories', 'powerapps-ninja' ); ?></p>
			<ul>
				<?php foreach ( pn_tool_categories() as $slug => $name ) : ?>
					<li><a href="<?php echo esc_url( pn_tool_url( 'tools/' . $slug . '/' ) ); ?>"><?php echo esc_html( $name . ' Tools' ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</nav>
		<nav aria-label="<?php esc_attr_e( 'Popular tools', 'powerapps-ninja' ); ?>">
			<p class="title"><?php esc_html_e( 'Popular tools', 'powerapps-ninja' ); ?></p>
			<ul>
				<?php foreach ( pn_popular_tools() as $slug => $name ) : ?>
					<li><a href="<?php echo esc_url( pn_tool_url( $slug . '/' ) ); ?>"><?php echo esc_html( $name ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</nav>
		<nav aria-label="<?php esc_attr_e( 'Company', 'powerapps-ninja' ); ?>">
			<p class="title"><?php esc_html_e( 'Company', 'powerapps-ninja' ); ?></p>
			<?php
			wp_nav_menu(
				array(
					'theme_location' => 'footer',
					'container'      => false,
					'depth'          => 1,
					'fallback_cb'    => 'pn_footer_fallback',
				)
			);
			?>
		</nav>
	</div>
	<div class="wrap footer-bottom">
		<span>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> PowerApps Ninja. <?php esc_html_e( 'All rights reserved.', 'powerapps-ninja' ); ?></span>
		<span><?php esc_html_e( 'Power Apps, Power Automate and Dynamics 365 are trademarks of Microsoft. This site is not affiliated with Microsoft.', 'powerapps-ninja' ); ?></span>
	</div>
</footer>
<?php wp_footer(); ?>
</body>
</html>
